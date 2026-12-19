package main

import (
	"math"
	"reflect"
	"testing"
)

func TestGroundKillReports(t *testing.T) {
	k, other, v, v2 := 592, 593, 8, 9
	unknown := wtrEvent{Type: "kill", T: 375751, Killer: &k, Weapon: "ap_i_t_ball_M20"}
	known, second, later, different, gun := unknown, unknown, unknown, unknown, unknown
	known.Victim, second.Victim = &v, &v2
	later.T++
	different.Killer = &other
	gun.Weapon = "other"
	events := []wtrEvent{unknown, known, unknown, second, later, different, gun, {Type: "launch"}}
	if got := groundKillReports(events); !reflect.DeepEqual(got, []int{1, 3, 4, 5, 6}) {
		t.Fatalf("unexpected report indices %v", got)
	}
}

func TestShellKillTiming(t *testing.T) {
	for _, c := range []struct {
		distance, speed float64
		early, credible uint32
	}{
		{417, 1770, 62, 270}, // Sinai, ZTZ96B
		{416, 1585, 40, 283}, // Eastern Europe, Leopard
		{588, 1120, 116, 532},
		{220, 970, 5, 255},
	} {
		sh := &groundCatShell{Speed: c.speed}
		from, to := [3]float64{}, [3]float64{c.distance, 2, 0}
		if _, ok := shellKillTiming(from, to, sh, c.early); ok {
			t.Errorf("accepted %v", c)
		}
		score, ok := shellKillTiming(from, to, sh, c.credible)
		older, _ := shellKillTiming(from, to, sh, c.credible+200)
		if !ok || score >= older {
			t.Errorf("bad ranking: %v", c)
		}
	}
}

// A 120 mm dart (M829A3 figures) fired level drops about 1.5–2 m over 1 km;
// a slow HE round drops far more. Checks gravity and drag act as expected.
func TestShellArcDrop(t *testing.T) {
	dart := &groundCatShell{Name: "120mm_m829a3", Speed: 1555, MassKg: 6.5, Cx: 0.75, CaliberM: 0.12, DragCalM: 0.025, MaxDistM: 10000}
	he := &groundCatShell{Name: "120mm_m908", Speed: 1410, MassKg: 11.4, Cx: 0.634, CaliberM: 0.12, MaxDistM: 8500}
	slow := &groundCatShell{Name: "75mm", Speed: 600, MassKg: 6, Cx: 0.3, CaliberM: 0.075, MaxDistM: 8000}
	c := shotCtx{}
	drop := func(sh *groundCatShell) float64 {
		pts, _, _, _, _ := c.fly(-1, 0, [3]float64{0, 0, 0}, 0, 0, sh, "cannon", -1)
		for i := 1; i < len(pts); i++ {
			if pts[i][2] >= 1000 {
				a, b := pts[i-1], pts[i]
				f := (1000 - a[2]) / (b[2] - a[2])
				return shotGunHeightM - (a[1] + (b[1]-a[1])*f)
			}
		}
		t.Fatalf("%s did not reach 1 km", sh.Name)
		return 0
	}
	d1, d2, d3 := drop(dart), drop(he), drop(slow)
	if d1 < 1.5 || d1 > 2.5 {
		t.Errorf("dart drop at 1 km = %.2f m, want 1.5-2.5", d1)
	}
	if !(d2 > d1 && d3 > 10) {
		t.Errorf("drops dart %.2f, HE %.2f, slow %.2f: slower rounds must drop more", d1, d2, d3)
	}
}

// solveElevation must put the arc through the target centre.
func TestSolveElevation(t *testing.T) {
	sh := &groundCatShell{Speed: 1650, MassKg: 4.3, Cx: 0.46, CaliberM: 0.12, MaxDistM: 10000}
	from, to := [3]float64{0, 100, 0}, [3]float64{0, 103, 1500}
	adj, ok := solveElevation(from, to, 0, sh)
	if !ok {
		t.Fatal("no solution")
	}
	pts, _, _, _, _ := shotCtx{}.fly(-1, 0, from, 0, adj, sh, "cannon", -1)
	for i := 1; i < len(pts); i++ {
		if pts[i][2] >= 1500 {
			a, b := pts[i-1], pts[i]
			y := a[1] + (b[1]-a[1])*(1500-a[2])/(b[2]-a[2])
			if math.Abs(y-(to[1]+1.2)) > 0.3 {
				t.Errorf("arc at target %.2f m, want %.2f", y, to[1]+1.2)
			}
			return
		}
	}
	t.Fatal("arc did not reach the target")
}

func TestGroundClassKey(t *testing.T) {
	for in, want := range map[string]string{"tankModels/us_m1a2_sep3_abrams": "us_m1a2_sep3_abrams", "US_M1A1_HC_ABRAMS": "us_m1a1_hc_abrams", `tankmodels\x.blk`: "x"} {
		if got := groundClassKey(in); got != want {
			t.Errorf("groundClassKey(%q) = %q, want %q", in, got, want)
		}
	}
}

func TestElevationAndContinuousVehicleSweep(t *testing.T) {
	if gunElevation(4) != -4 || gunElevation(-3) != 3 {
		t.Fatal("positive wire pitch must point down")
	}
	// At 1600 m/s a check covers 16 m. The centre lies in the first half.
	c := shotCtx{units: []wtrUnit{{Kind: "ground", TEnd: 1000}}, live: map[int][]acmiSample{0: {{t: 0, z: 36, y: 0.8}}}}
	_, end, hit, _, miss := c.fly(-1, 0, [3]float64{}, 0, 0, &groundCatShell{Speed: 1600, MaxDistM: 100}, "cannon", 0)
	if end != "vehicle" || hit != 0 || miss < 0 || miss > 0.1 {
		t.Fatalf("swept hit: %s %d %.2f", end, hit, miss)
	}
}
