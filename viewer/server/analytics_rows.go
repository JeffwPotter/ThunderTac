package main

import (
	"encoding/binary"
	"encoding/json"
	"fmt"
	"math"
	"sort"
	"strings"
)

type groundArea struct {
	Name, Type   string
	X, Y, Z      float64
	SizeX, SizeZ *float64
}

type groundPlayer struct {
	Slot, Team int
	UserID     *uint64
	Name       string
	Vehicles   []int
	GroundInfo struct {
		Outcome               string
		LineupBR, EffectiveBR *float64
		StepsBelowObservedMax *int
		Premade               *bool
	}
	Results struct{ Kills, Deaths, Assists, CaptureZone, Score *int }
}

type groundUnit struct {
	wUnit
	roll         []float64
	GroundRating struct {
		Class, Source string
		BR            *float64
	}
}

func bit(b bool) int {
	if b {
		return 1
	}
	return 0
}

func nullable[T any](p *T) any {
	if p == nil {
		return nil
	}
	return *p
}

func (f *groundFile) insert(db groundDB, markers []groundArea) error {
	data, err := readZipEntries(f.path, map[string]bool{"players.json": true, "units.json": true, "events.json": true, "tracks.bin": true, "map.json": true, "shots.json": true})
	if err != nil {
		return err
	}
	var players []groundPlayer
	var units []groundUnit
	var events []wEvent
	var world struct{ Areas []groundArea }
	for name, target := range map[string]any{"players.json": &players, "units.json": &units, "events.json": &events, "map.json": &world} {
		if err := json.Unmarshal(data[name], target); err != nil {
			return fmt.Errorf("%s: %w", name, err)
		}
	}
	m := f.manifest.Match
	id := f.manifest.Source.SessionID
	info := m.GroundInfo
	enriched := info != nil
	if info == nil {
		info = &matchGroundInfo{TeamSizes: map[int]int{}}
		for _, p := range players {
			info.TeamSizes[p.Team]++
		}
		info.WinnerConfidence = "unknown"
	}
	_, err = db.run("INSERT INTO matches VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)",
		id, levelBase(m.Level), m.Mission, m.StartTimeUTC,
		m.TimePlayedS, f.manifest.Source.ReplayVersion, f.manifest.Decoder.Version, nullable(info.WinningTeam),
		info.WinnerConfidence, info.WinnerSignal, info.TeamSizes[1], info.TeamSizes[2],
		info.AwardRecipients[1], info.AwardRecipients[2], nullable(info.ObservedLowBR), nullable(info.ObservedHighBR),
		info.RatedPlayers, f.fingerprint, bit(enriched), f.manifest.Created)
	if err != nil {
		return err
	}
	for i := range units {
		u := &units[i]
		if u.Kind != "ground" && u.Kind != "aircraft" {
			continue
		}
		if u.ID != i {
			return fmt.Errorf("invalid unit ID %d", i)
		}
		if err = u.readTrack(data["tracks.bin"]); err != nil {
			return fmt.Errorf("unit %d: %w", i, err)
		}
	}
	fixes, windows, err := matchFiringPositions(data["shots.json"], events, units)
	if err != nil {
		return fmt.Errorf("shots.json: %w", err)
	}
	spawns := 0
	for _, p := range players {
		g, r := p.GroundInfo, p.Results
		var premade any
		if g.Premade != nil {
			premade = bit(*g.Premade)
		}
		if g.Outcome == "" {
			g.Outcome = "unknown"
		}
		_, err = db.run("INSERT INTO players VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
			id, p.Slot, nullable(p.UserID), p.Name,
			p.Team, g.Outcome, nullable(g.LineupBR), nullable(g.EffectiveBR),
			nullable(g.StepsBelowObservedMax), premade, nullable(r.Kills), nullable(r.Deaths),
			nullable(r.Assists), nullable(r.CaptureZone), nullable(r.Score))
		if err != nil {
			return err
		}
		for i, n := range p.Vehicles {
			if n < 0 || n >= len(units) {
				return fmt.Errorf("missing vehicle %d", n)
			}
			u := &units[n]
			if u.Kind != "ground" || u.Player == nil || *u.Player != p.Slot || u.n() == 0 || u.TEnd < u.TStart {
				return fmt.Errorf("invalid ground spawn %d", n)
			}
			rating := u.GroundRating
			if rating.Source == "" {
				rating.Source = "unknown"
			}
			_, err = db.run("INSERT INTO spawns VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
				id, n, p.Slot, i+1,
				u.Class, u.Name, rating.Class, nullable(rating.BR),
				rating.Source, u.TStart, u.TEnd, u.TEnd-u.TStart,
				bit(u.Destroyed))
			if err != nil {
				return err
			}
			spawns++
			if err = u.indexTrack(db, id, windows[n]); err != nil {
				return err
			}
		}
	}
	if spawns == 0 {
		return fmt.Errorf("no player ground spawns")
	}
	for i, e := range events {
		if e.Type != "kill" {
			continue
		}
		k := participant(units, e.Killer, e.T)
		v := participant(units, e.Victim, e.T)
		if e.KillerPlayer != nil {
			k.slot = e.KillerPlayer
		}
		var distance any
		if k.pos != nil && v.pos != nil {
			distance = k.pos.sub(*v.pos).norm()
		}
		_, err = db.run("INSERT INTO engagements VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
			id, i, e.T, nullable(e.Killer),
			nullable(k.slot), k.kind, nullable(e.Victim), nullable(v.slot),
			v.kind, e.Weapon, bit(e.TeamKill), k.coord(0),
			k.coord(1), k.coord(2), v.coord(0), v.coord(1),
			v.coord(2), distance)
		if err != nil {
			return err
		}
		if k.kind == "ground" {
			if err = fixes[i].store(db, id, i); err != nil {
				return err
			}
		}
	}
	areas, source := markers, "rbBriefing"
	if len(areas) == 0 {
		source = "wtrArea"
		for _, area := range world.Areas {
			name := strings.ToLower(area.Name)
			if strings.Contains(name, "capture_area") || strings.Contains(name, "capturezone") {
				areas = append(areas, area)
			}
		}
	}
	for _, a := range areas {
		_, err = db.run("INSERT INTO objectives VALUES(?,?,?,?,?,?,?,?,?)",
			id, a.Name, a.Type, a.X,
			a.Y, a.Z, nullable(a.SizeX), nullable(a.SizeZ),
			source)
		if err != nil {
			return err
		}
	}
	return nil
}

func (u *groundUnit) readTrack(data []byte) error {
	for _, c := range u.Columns {
		var dst *[]float64
		switch c.Name {
		case "heading":
			dst = &u.Heading
		case "roll":
			dst = &u.roll
		case "pitch":
			dst = &u.Pitch
		case "t":
			dst = &u.T
		case "x":
			dst = &u.X
		case "y":
			dst = &u.Y
		case "z":
			dst = &u.Z
		default:
			continue
		}
		if c.Offset < 0 || c.Offset > len(data) || c.Count < 0 || c.Count > (len(data)-c.Offset)/4 || c.Count != u.Samples {
			return fmt.Errorf("invalid %s column", c.Name)
		}
		values := make([]float64, c.Count)
		for i := range values {
			raw := binary.LittleEndian.Uint32(data[c.Offset+i*4:])
			if c.Name == "t" {
				values[i] = float64(raw)
			} else {
				values[i] = float64(math.Float32frombits(raw))
				if math.IsNaN(values[i]) || math.IsInf(values[i], 0) {
					return fmt.Errorf("non-finite coordinate")
				}
			}
		}
		*dst = values
	}
	if u.n() != u.Samples || len(u.X) != u.n() || len(u.Y) != u.n() || len(u.Z) != u.n() || !sort.Float64sAreSorted(u.T) {
		return fmt.Errorf("inconsistent track")
	}
	return nil
}

type eventSide struct {
	slot *int
	kind string
	pos  *vec3
}

func (s eventSide) coord(i int) any {
	if s.pos == nil {
		return nil
	}
	return s.pos[i]
}

func participant(units []groundUnit, index *int, t float64) eventSide {
	if index == nil || *index < 0 || *index >= len(units) {
		return eventSide{}
	}
	u := &units[*index]
	s := eventSide{slot: u.Player, kind: u.Kind}
	// Allow the last nearby sample when a destruction event ends the track.
	if u.n() > 0 && t >= u.T[0] && t <= u.T[u.n()-1]+1000 {
		i := u.idx(t)
		if t-u.T[i] <= 1000 && (i+1 == u.n() || t == u.T[i] || u.T[i+1]-t <= 1000) {
			pos := u.pos(t)
			s.pos = &pos
		}
	}
	return s
}
