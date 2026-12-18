package main

import "math"

type missileKillCandidate struct {
	id              int
	weaponMatch     bool
	delta, endDelta uint32
	distance        float64
}

func (a missileKillCandidate) betterThan(b missileKillCandidate) bool {
	if a.weaponMatch != b.weaponMatch {
		return a.weaponMatch
	}
	// Use the same timing tolerance as kill-report model identification.
	// Outside it, keep the spatial fallback for delayed damage reports.
	nearA, nearB := a.delta <= missileNameMatchWindowMS, b.delta <= missileNameMatchWindowMS
	if nearA != nearB {
		return nearA
	}
	if nearA {
		if a.delta != b.delta {
			return a.delta < b.delta
		}
		if a.endDelta != b.endDelta {
			return a.endDelta < b.endDelta
		}
	}
	if a.distance != b.distance {
		return a.distance < b.distance
	}
	return a.id < b.id
}

// wtrLinkMissileKill considers only missiles belonging to the recorded killer.
// Rank each track once, at its closest sample, so a later pass by a second
// missile cannot win just because it passed closer to the wreck.
func wtrLinkMissileKill(ev *wtrEvent, ids []int, units []wtrUnit, live map[int][]acmiSample, victim []acmiSample, aliases map[string]missileWeaponAlias, cat *wtrCatalog) {
	key := normalizeMissileWeaponAliasKey(ev.Weapon)
	alias, known := missileWeaponAliasForWithTable(ev.Weapon, aliases)
	if known && alias.role == "Bomb" {
		return
	}
	if known && alias.internal != "" {
		key = normalizeMissileWeaponAliasKey(alias.internal)
	}
	model := alias.model
	if cat != nil && model == "" {
		model, _ = cat.missiles[key]["name"].(string)
	}
	best := missileKillCandidate{id: -1}
	for _, id := range ids {
		u := units[id]
		if u.TStart > ev.T {
			continue
		}
		c := missileKillCandidate{id: id, distance: 150, endDelta: absDiffU32(u.TEnd, ev.T)}
		if m := u.Missile; m != nil && key != "" {
			internal := normalizeMissileWeaponAliasKey(m.InternalName)
			c.weaponMatch = internal == key || (model != "" && m.Model == model)
			// Unknown models and unrecognised report names still need geometry.
			if !c.weaponMatch && internal != "" && (known || model != "") {
				continue
			}
		}
		for _, s := range live[id] {
			dt := absDiffU32(s.t, ev.T)
			if dt > 4000 {
				continue
			}
			p, ok := wtrInterpolate(victim, s.t)
			if !ok {
				continue
			}
			d := wtrNorm([3]float64{s.x - p[0], s.y - p[1], s.z - p[2]})
			if d < c.distance || (d == c.distance && dt < c.delta) {
				c.distance, c.delta = d, dt
			}
		}
		if c.distance < 150 && (best.id < 0 || c.betterThan(best)) {
			best = c
		}
	}
	if best.id >= 0 {
		d := int(math.Round(best.distance))
		ev.Missile, ev.MissDist = &best.id, &d
	}
}
