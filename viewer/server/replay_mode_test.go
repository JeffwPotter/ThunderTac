package main

import "testing"

func TestReplayMode(t *testing.T) {
	var m groundManifest
	m.Format = "wtr"
	m.Schema = 1
	m.Source.SessionID = "1234567890abcdef"
	m.Source.Complete = true
	m.Source.Server = true
	m.Match.Difficulty = 117
	m.Match.Mission = "missions/TANKS/one.blk"
	if m.replayMode() != "ground" {
		t.Fatal("ground")
	}
	for _, mutate := range []func(*groundManifest){
		func(v *groundManifest) { v.Source.Server = false },
		func(v *groundManifest) { v.Source.Complete = false },
		func(v *groundManifest) { v.Source.SessionID = "0000000000000000" },
		func(v *groundManifest) { v.Match.Difficulty = 1 },
		func(v *groundManifest) { v.Match.Mission = "missions/fleet/one.blk" },
	} {
		v := m
		mutate(&v)
		if v.replayMode() != "other" {
			t.Fatal(v)
		}
	}
	m.Match.Mission = "missions/planes/one.blk"
	if m.replayMode() != "air" {
		t.Fatal("air")
	}
}
