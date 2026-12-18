package main

import (
	"math"
	"testing"
)

func TestShotRangeGeometry(t *testing.T) {
	shooter, target := 0, 1
	for _, height := range []float64{0, 6000, -6000} {
		at := func(x, y float64) *wUnit {
			return &wUnit{T: []float64{0, 1000}, X: []float64{x, x + 300}, Y: []float64{y, y}, Z: []float64{0, 0}}
		}
		c := ctx{s: &wSession{Units: []*wUnit{at(0, 8000), at(8000, 8000+height), {}}},
			phys: map[int]*missilePhys{2: parityPhys()[0]}}
		sh := c.shot(wLaunch{Shooter: &shooter, Target: &target, Missile: 2, Guidance: "IR"})
		if *sh.RangeM != math.Hypot(8000, height) || *sh.HorizontalRangeM != 8000 {
			t.Fatalf("wrong direct or horizontal distance for height delta %v", height)
		}
		if !sh.EnvelopeKnown || *sh.RangeRatio != *ofp(8000 / *sh.RmaxM) {
			t.Fatalf("expected horizontal envelope ratio for height delta %v", height)
		}
	}
}

func TestAverageShotRange(t *testing.T) {
	for _, tc := range []struct {
		name            string
		ranges          []opt
		count, sum, avg float64
	}{
		{"Soviet Suburbs", []opt{ofi(9342), ofi(8811), nil, ofi(2957), ofi(2062), nil}, 4, 23172, 5793},
		{"zero is measured", []opt{ofi(0), ofi(8000)}, 2, 8000, 4000},
		{"all unknown", []opt{nil, nil}, 0, 0, 0},
		{"no shots", nil, 0, 0, 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			a, p := analysis{}, playerA{Summary: map[string]float64{}}
			for i, r := range tc.ranges {
				a.Shots = append(a.Shots, shotA{RangeM: r})
				p.Shots = append(p.Shots, i)
			}
			(&ctx{}).summarise(&a, &p)
			avg, present := p.Summary["avgShotRangeM"]
			if present != (tc.count > 0) || avg != tc.avg || p.Summary["shotsWithRange"] != tc.count || p.Summary["totalShotRangeM"] != tc.sum {
				t.Fatalf("unexpected range summary %v", p.Summary)
			}
		})
	}
}
