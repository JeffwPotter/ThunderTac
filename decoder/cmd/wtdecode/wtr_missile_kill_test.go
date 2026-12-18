package main

import "testing"

func TestMissileKillAttribution(t *testing.T) {
	// Simplified closest samples relative to a stationary victim. In each
	// replay case the second missile previously won on distance alone.
	for _, tc := range []struct {
		name, weapon, first, second string
		t, a, b                     uint32
		da, db                      int
	}{
		{"Spain", "su_r_73_default", "su_r_73", "su_r_77_1", 219797, 219757, 220481, 19, 1},
		{"Northern India mixed", "jp_aam3_default", "jp_aam3", "jp_aam4", 346749, 346709, 348804, 2, 1},
		{"Northern India AIM-120D", "us_aim_120d", "us_aim_120d", "us_aim_120d", 176364, 176324, 178538, 16, 6},
		{"Northern India AIM-120C-5", "us_aim_120c_5", "us_aim_120c_5", "us_aim_120c_5", 145622, 145581, 145829, 32, 26},
		{"Sinai", "us_agm_179_mr_ir", "us_agm_179_mr_ir", "us_agm_179_mr_ir", 580329, 580268, 580972, 5, 2},
		{"weapon beats closer timing", "SU_R_73_DEFAULT", "su_r_73", "jp_aam4", 5000, 4960, 5000, 19, 1},
		{"alias", "rail_default", "round", "other", 5000, 4960, 5000, 19, 1},
		{"unknown weapon", "", "", "", 5000, 4960, 6000, 19, 1},
	} {
		t.Run(tc.name, func(t *testing.T) {
			units := []wtrUnit{
				{Missile: &wtrMissile{InternalName: tc.first}, TEnd: tc.a},
				{Missile: &wtrMissile{InternalName: tc.second}, TEnd: tc.b},
			}
			live := map[int][]acmiSample{0: {{t: tc.a, x: float64(tc.da)}}, 1: {{t: tc.b, x: float64(tc.db)}}}
			victim := []acmiSample{{t: tc.t - 4000}, {t: tc.t + 4000}}
			for _, ids := range [][]int{{0, 1}, {1, 0}} {
				ev := wtrEvent{T: tc.t, Weapon: tc.weapon}
				wtrLinkMissileKill(&ev, ids, units, live, victim, map[string]missileWeaponAlias{"rail": {internal: "round"}}, nil)
				if ev.Missile == nil || *ev.Missile != 0 || ev.MissDist == nil || *ev.MissDist != tc.da {
					t.Fatalf("wanted first missile at %d m, order %v", tc.da, ids)
				}
			}
		})
	}
}

func TestMissileKillEligibility(t *testing.T) {
	victim := []acmiSample{{t: 0}, {t: 10000}}
	for _, tc := range []struct {
		name, weapon, internal string
		start, sample          uint32
		distance               float64
		link                   bool
	}{
		{"incompatible", "jp_aam4", "su_r_73", 1000, 5000, 1, false},
		{"catalogue mismatch", "known", "other", 1000, 5000, 1, false},
		{"bomb", "bomb", "", 1000, 5000, 1, false},
		{"fired later", "", "", 5020, 5080, 1, false},
		{"too far", "jp_aam4", "jp_aam4", 1000, 5000, 150, false},
		{"too early", "jp_aam4", "jp_aam4", 100, 999, 1, false},
		{"delayed kill", "jp_aam4", "jp_aam4", 100, 2000, 9, true},
		{"unidentified track", "jp_aam4", "", 1000, 5000, 8, true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			ev := wtrEvent{T: 5000, Weapon: tc.weapon}
			units := []wtrUnit{{TStart: tc.start, TEnd: tc.sample, Missile: &wtrMissile{InternalName: tc.internal}}}
			live := map[int][]acmiSample{0: {{t: tc.sample, x: tc.distance}}}
			cat := &wtrCatalog{missiles: map[string]map[string]any{"known": {"name": "Known"}}}
			wtrLinkMissileKill(&ev, []int{0}, units, live, victim, map[string]missileWeaponAlias{"bomb": {role: "Bomb"}}, cat)
			if (ev.Missile != nil) != tc.link || (ev.MissDist != nil) != tc.link {
				t.Fatalf("expected link=%v", tc.link)
			}
		})
	}
}
