package main

import (
	"testing"

	packetaward "github.com/maxsupermanhd/wrpl-inspector/v3/wrpl/packet/parser/award"
)

func TestGroundWinner(t *testing.T) {
	players := []wtrPlayer{{Slot: 1, Team: 1}, {Slot: 2, Team: 1}, {Slot: 3, Team: 1}, {Slot: 4, Team: 2}}
	for _, tc := range []struct {
		slots      []byte
		complete   bool
		team       int
		confidence string
	}{
		{nil, true, 0, "unknown"},
		{[]byte{1, 1}, true, 0, "unknown"},
		{[]byte{1, 2}, true, 1, "provisional"},
		{[]byte{1, 2, 3, 3}, true, 1, "high"},
		{[]byte{4}, true, 2, "high"},
		{[]byte{1, 2, 3}, false, 0, "unknown"},
		{[]byte{1, 2, 3, 4}, true, 0, "unknown"},
		{[]byte{4, 99}, true, 0, "unknown"},
	} {
		awards := []packetaward.Award{{Player: 4, AwardName: "other"}}
		for _, s := range tc.slots {
			awards = append(awards, packetaward.Award{Player: s, AwardName: "hidden_win_streak"})
		}
		got := inferWinner(players, awards, tc.complete)
		if got.WinningTeam != tc.team || got.WinnerConfidence != tc.confidence || got.AwardRecipients[1] > 3 {
			t.Errorf("%+v got %+v", tc, got)
		}
	}
}

func TestGroundRatingSourcesAndSquads(t *testing.T) {
	type row = map[string]any
	player := func(id uint64, team int, auto bool) wtrPlayer {
		return wtrPlayer{Slot: int(id), UserID: id, Team: team, Results: row{"autoSquad": auto, "squadId": int64(7)}}
	}
	ps := []wtrPlayer{player(1, 1, false), player(2, 1, false), player(3, 1, true), player(4, 2, false), player(5, 2, true)}
	ps[0].Vehicles = []int{0, 1, 2}
	us := []wtrUnit{{Class: "tankmodels/tank"}, {Class: "reserve"}, {Class: "unknown"}}
	lineup := func(n int64) row {
		return row{"mrank": int64(99), "crafts_info": row{"tank": row{"name": "tank", "mrank": int64(0)}, "air": row{"name": "plane", "mrank": n}}}
	}
	results := row{"matchingInfo": row{"1": lineup(1), "2": lineup(4), "3": lineup(0), "4": lineup(2)}}
	rank := 3
	cat := map[string]ratingEntry{"tank": {Rank: &rank}, "reserve": {Rank: &rank}}
	m := groundInfo(ps, us, results, nil, true, cat)
	if m.ObservedLow != 1 || m.ObservedHigh != 2.3 || m.RatedPlayers != 4 {
		t.Fatal(m)
	}
	for i, want := range []float64{2.3, 2.3, 1, 1.7, 0} {
		if ps[i].GroundInfo.EffectiveBR != want {
			t.Errorf("player %d got %+v", i, ps[i].GroundInfo)
		}
	}
	if ps[0].GroundInfo.LineupBR != 1.3 || *ps[2].GroundInfo.StepsBelowMax != 4 || ps[4].GroundInfo.StepsBelowMax != nil {
		t.Fatal("bad lineup or missing data handling")
	}
	for i, want := range []string{"replay", "catalogueEstimate", "unknown"} {
		if got := us[i].GroundRating; got.Source != want || got.BR != []float64{1, 2, 0}[i] {
			t.Errorf("unit %d got %+v", i, got)
		}
	}
}
