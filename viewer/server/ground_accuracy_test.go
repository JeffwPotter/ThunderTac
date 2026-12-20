package main

import (
	"testing"
)

func TestGroundShotAttribution(t *testing.T) {
	k, v := 0, 1
	e := wEvent{Type: "kill", T: 300, Killer: &k, Victim: &v, Weapon: "AP"}
	tracks := []groundUnit{{wUnit: wUnit{Kind: "ground", T: []float64{0, 100, 300}, X: []float64{0, 2, 7}, Y: []float64{0, 0, 0}, Z: []float64{0, 0, 0}, Heading: []float64{359, 1, 4}}}, {wUnit: wUnit{Kind: "ground", T: []float64{0, 100, 300}, X: []float64{100, 102, 107}, Y: []float64{0, 0, 0}, Z: []float64{0, 0, 0}}}}
	raw := []byte(`{"shots":[{"kill":true,"t":50,"unit":0,"hit":1,"shell":"ap","end":"vehicle","tEnd":250,"missM":1}]}`)
	match := func(es []wEvent) firingFix {
		t.Helper()
		fixes, _, err := matchFiringPositions(raw, es, tracks)
		if err != nil {
			t.Fatal(err)
		}
		return fixes[0]
	}
	f := match([]wEvent{e})
	if f.reason != "aligned" || f.shooter[0] != 1 || f.target[0] != 101 || f.estimatedVictim[0] != 105.75 || *f.heading != 360 {
		t.Fatalf("bad fix %+v", f)
	}
	if match([]wEvent{e, e}).reason != "ambiguous" {
		t.Fatal("one shot was reused")
	}
	tracks[0].T = []float64{0, 250, 300}
	if match([]wEvent{e}).reason != "track_gap" {
		t.Fatal("interpolated across a gap")
	}
	for _, bad := range []wEvent{
		{Type: "kill", Killer: &k, Victim: &v, T: 40, Weapon: "ap"},
		{Type: "kill", Killer: &k, Victim: &v, T: 300, Weapon: "wrong"},
		{Type: "kill", Killer: &k, Victim: &k, T: 300, Weapon: "ap"},
	} {
		if match([]wEvent{bad}).reason != "" {
			t.Fatal("matched unrelated shot")
		}
	}
}

type sampledTrack struct {
	groundDB
	times []float64
}

func (s *sampledTrack) run(_ string, args ...any) (int, error) {
	s.times = append(s.times, args[2].(float64))
	return 0, nil
}
func TestAdaptiveGroundSamples(t *testing.T) {
	u := groundUnit{}
	for i := 0; i <= 100; i++ {
		u.T = append(u.T, float64(i*50))
		u.Y = append(u.Y, 0)
		u.Z = append(u.Z, 0)
		u.X = append(u.X, float64(max(0, i-80)))
	}
	s := new(sampledTrack)
	if err := u.indexTrack(s, "test", []float64{2000}); err != nil {
		t.Fatal(err)
	}
	got := map[float64]bool{}
	for _, v := range s.times {
		got[v] = true
	}
	for _, t0 := range u.T {
		if (t0 == 0 || (1000 <= t0 && t0 <= 3000) || t0 >= 4000) && !got[t0] {
			t.Fatalf("lost %.0f ms", t0)
		}
	}
	if got[500] {
		t.Fatal("kept redundant stationary sample")
	}
}
