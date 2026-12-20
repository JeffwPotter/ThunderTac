package main

import (
	_ "embed"
	"encoding/json"
	"math"
	"os"
	"path/filepath"
	"strconv"

	packetaward "github.com/maxsupermanhd/wrpl-inspector/v3/wrpl/packet/parser/award"
)

//go:embed data/ground_ratings.json
var defaultRatings []byte

type ratingEntry struct {
	Class string
	Rank  *int
}

func loadRatings() map[string]ratingEntry {
	dir := *wtrCatalogDir
	if dir == "" {
		exe, _ := os.Executable()
		dir = filepath.Join(filepath.Dir(exe), "..", "assets", "catalog")
	}
	local, _ := os.ReadFile(filepath.Join(dir, "ground_ratings.json"))
	for _, raw := range [][]byte{local, defaultRatings} {
		var cat struct {
			Schema   int
			Vehicles map[string]ratingEntry
		}
		if json.Unmarshal(raw, &cat) == nil && cat.Schema == 1 && len(cat.Vehicles) > 0 {
			return cat.Vehicles
		}
	}
	return nil
}

type playerGroundInfo struct {
	Outcome       string  `json:"outcome"`
	LineupBR      float64 `json:"lineupBR,omitempty"`
	EffectiveBR   float64 `json:"effectiveBR,omitempty"`
	StepsBelowMax *int    `json:"stepsBelowObservedMax,omitempty"`
	Premade       *bool   `json:"premade,omitempty"`
}

type vehicleRating struct {
	Class  string  `json:"class,omitempty"`
	Rank   *int    `json:"rank,omitempty"`
	BR     float64 `json:"br,omitempty"`
	Source string  `json:"source"`
}

type groundMatch struct {
	WinningTeam      int         `json:"winningTeam,omitempty"`
	WinnerConfidence string      `json:"winnerConfidence"`
	WinnerSignal     string      `json:"winnerSignal"`
	TeamSizes        map[int]int `json:"teamSizes"`
	AwardRecipients  map[int]int `json:"awardRecipients"`
	ObservedLow      float64     `json:"observedLowBR,omitempty"`
	ObservedHigh     float64     `json:"observedHighBR,omitempty"`
	RatedPlayers     int         `json:"ratedPlayers"`
}

func inferWinner(players []wtrPlayer, awards []packetaward.Award, complete bool) groundMatch {
	m := groundMatch{WinnerConfidence: "unknown", WinnerSignal: "hidden_win_streak", TeamSizes: map[int]int{}, AwardRecipients: map[int]int{1: 0, 2: 0}}
	teams := map[int]int{}
	for _, p := range players {
		if _, ok := teams[p.Slot]; ok {
			complete = false
		}
		teams[p.Slot] = p.Team
		m.TeamSizes[p.Team]++
	}
	seen := map[int]bool{}
	for _, a := range awards {
		if a.AwardName != m.WinnerSignal {
			continue
		}
		slot := int(a.Player)
		team := teams[slot]
		if team != 1 && team != 2 {
			complete = false
			continue
		}
		if !seen[slot] {
			m.AwardRecipients[team]++
			seen[slot] = true
		}
	}
	if !complete || m.TeamSizes[1] == 0 || m.TeamSizes[2] == 0 {
		return m
	}
	for team := 1; team <= 2; team++ {
		n := m.AwardRecipients[team]
		if m.AwardRecipients[3-team] == 0 && n*2 > m.TeamSizes[team] {
			m.WinningTeam = team
			m.WinnerConfidence = "provisional"
			if n == m.TeamSizes[team] {
				m.WinnerConfidence = "high"
			}
		}
	}
	return m
}

func groundBR(rank int) float64 { return math.Round((1+float64(rank)/3)*10) / 10 }

// Use the whole lineup, including aircraft. The summary mrank can describe
// only the last vehicle. Keep integer steps until display conversion.
func lineupRanks(raw any) (map[string]int, int) {
	row, _ := raw.(map[string]any)
	crafts, _ := row["crafts_info"].(map[string]any)
	ranks := map[string]int{}
	top := -1
	for _, v := range crafts {
		craft, _ := v.(map[string]any)
		name, _ := craft["name"].(string)
		n, ok := craft["mrank"].(int64)
		if !ok || n < 0 || n > 100 || name == "" {
			continue
		}
		key := groundClassKey(name)
		ranks[key] = max(ranks[key], int(n))
		top = max(top, int(n))
	}
	return ranks, top
}

func groundInfo(players []wtrPlayer, units []wtrUnit, results map[string]any, awards []packetaward.Award, complete bool, cat map[string]ratingEntry) groundMatch {
	m := inferWinner(players, awards, complete)
	matching, _ := results["matchingInfo"].(map[string]any)
	type squad struct {
		team int
		id   int64
	}
	squads := map[squad]int{}
	groups := make([]squad, len(players))
	tops := make([]int, len(players))
	high := -1
	for i, p := range players {
		g := &playerGroundInfo{Outcome: "unknown"}
		players[i].GroundInfo = g
		if m.WinningTeam != 0 && (p.Team == 1 || p.Team == 2) {
			g.Outcome = "defeat"
			if p.Team == m.WinningTeam {
				g.Outcome = "victory"
			}
		}
		ranks, top := lineupRanks(matching[strconv.FormatUint(p.UserID, 10)])
		tops[i] = top
		if top >= 0 {
			g.LineupBR = groundBR(top)
			high = max(high, top)
			m.RatedPlayers++
		}
		id, hasID := p.Results["squadId"].(int64)
		if auto, ok := p.Results["autoSquad"].(bool); ok && hasID {
			premade := !auto && id > 0
			g.Premade = &premade
			if premade {
				key := squad{p.Team, id}
				groups[i] = key
				if top >= 0 {
					squads[key] = max(squads[key], top)
				}
			}
		}
		for _, idx := range p.Vehicles {
			if idx < 0 || idx >= len(units) {
				continue
			}
			u := &units[idx]
			key := groundClassKey(u.Class)
			entry := cat[key]
			r := &vehicleRating{Class: entry.Class, Source: "unknown"}
			if n, ok := ranks[key]; ok {
				r.Rank = &n
				r.Source = "replay"
			} else if entry.Rank != nil && *entry.Rank >= 0 && *entry.Rank <= 100 {
				r.Rank = entry.Rank
				r.Source = "catalogueEstimate"
			}
			if r.Rank != nil {
				r.BR = groundBR(*r.Rank)
			}
			u.GroundRating = r
		}
	}
	for i, top := range tops {
		if top < 0 {
			continue
		}
		if n, ok := squads[groups[i]]; ok {
			top = max(top, n)
		}
		g := players[i].GroundInfo
		g.EffectiveBR = groundBR(top)
		steps := high - top
		g.StepsBelowMax = &steps
		if m.ObservedLow == 0 || g.EffectiveBR < m.ObservedLow {
			m.ObservedLow = g.EffectiveBR
		}
	}
	if high >= 0 {
		m.ObservedHigh = groundBR(high)
	}
	return m
}
