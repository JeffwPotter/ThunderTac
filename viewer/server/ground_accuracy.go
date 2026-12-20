package main

import (
	"encoding/json"
	"math"
	"sort"
	"strings"
)

type groundShot struct {
	Unit                int
	Hit                 *int
	Kill                bool
	T                   float64
	Shell, Class, End   string
	TEnd                float64
	MissM               *float64
	BearingDeg, ElevDeg *float64
}

type firingFix struct {
	shot                             *groundShot
	shooter, target, estimatedVictim *vec3
	heading, pitch, roll             *float64
	gap                              float64
	reason                           string
}

func firingPosition(u *groundUnit, t float64) (*vec3, float64) {
	if !u.alive(t) {
		return nil, 0
	}
	i := u.idx(t)
	gap := 0.0
	if t != u.T[i] {
		if i+1 >= u.n() {
			return nil, 0
		}
		gap = u.T[i+1] - u.T[i]
		if gap > 200 {
			return nil, gap
		}
	}
	p := u.pos(t)
	return &p, gap
}

// Track angles are degrees. Interpolate through the short arc across north.
func angleAt(u *groundUnit, values []float64, t float64) *float64 {
	if len(values) != u.n() || !u.alive(t) {
		return nil
	}
	i := u.idx(t)
	v := values[i]
	if t > u.T[i] && i+1 < u.n() {
		v += math.Remainder(values[i+1]-v, 360) * (t - u.T[i]) / (u.T[i+1] - u.T[i])
	}
	return &v
}

// Require a one-to-one decoder-tagged kill shot. Never choose a shot on
// time alone or use a simulated impact as a measured vehicle position.
func matchFiringPositions(raw []byte, events []wEvent, units []groundUnit) (map[int]firingFix, map[int][]float64, error) {
	var doc struct{ Shots []groundShot }
	if len(raw) > 0 {
		if err := json.Unmarshal(raw, &doc); err != nil {
			return nil, nil, err
		}
	}
	candidates := map[int][]*groundShot{}
	uses := map[*groundShot]int{}
	windows := map[int][]float64{}
	mark := func(unit *int, t float64) {
		if unit != nil {
			windows[*unit] = append(windows[*unit], t)
		}
	}
	for i, e := range events {
		if e.Type != "kill" {
			continue
		}
		mark(e.Killer, e.T)
		mark(e.Victim, e.T)
		if e.Killer == nil || e.Victim == nil || e.Weapon == "" {
			continue
		}
		for j := range doc.Shots {
			sh := &doc.Shots[j]
			if !sh.Kill || sh.Hit == nil || sh.Unit != *e.Killer || *sh.Hit != *e.Victim || !strings.EqualFold(sh.Shell, e.Weapon) || sh.T > e.T || e.T-sh.T > 6000 {
				continue
			}
			candidates[i] = append(candidates[i], sh)
			uses[sh]++
		}
	}
	fixes := map[int]firingFix{}
	for i, list := range candidates {
		e := events[i]
		sh := list[0]
		if len(list) != 1 || uses[sh] != 1 {
			fixes[i] = firingFix{reason: "ambiguous"}
			continue
		}
		if sh.Unit < 0 || sh.Unit >= len(units) || units[sh.Unit].Kind != "ground" {
			continue
		}
		u := &units[sh.Unit]
		p, gap := firingPosition(u, sh.T)
		if p == nil {
			fixes[i] = firingFix{reason: "track_gap", gap: gap}
			continue
		}
		fix := firingFix{shot: sh, shooter: p, gap: gap, reason: "matched", heading: angleAt(u, u.Heading, sh.T), pitch: angleAt(u, u.Pitch, sh.T), roll: angleAt(u, u.roll, sh.T)}
		if *sh.Hit >= 0 && *sh.Hit < len(units) {
			target := &units[*sh.Hit]
			fix.target, _ = firingPosition(target, sh.T)
			// The arc is a consistency check only. Its endpoint is not server impact telemetry.
			if target.Kind == "ground" && fix.target != nil && sh.End == "vehicle" && sh.MissM != nil && *sh.MissM <= 5 && sh.TEnd >= sh.T && math.Abs(sh.TEnd-e.T) <= 500 {
				fix.reason = "aligned"
				fix.estimatedVictim, _ = firingPosition(target, sh.TEnd)
			}
		}
		fixes[i] = fix
		mark(e.Killer, sh.T)
		mark(e.Victim, sh.T)
	}
	for _, ts := range windows {
		sort.Float64s(ts)
	}
	return fixes, windows, nil
}

func (fix firingFix) store(db groundDB, id string, i int) error {
	if fix.reason == "" {
		fix.reason = "unmatched"
	}
	var t, bearing, elevation, distance any
	if sh := fix.shot; sh != nil {
		t = sh.T
		if sh.BearingDeg != nil && *sh.BearingDeg >= 0 {
			bearing = *sh.BearingDeg
			elevation = nullable(sh.ElevDeg)
		}
		if fix.target != nil {
			distance = fix.shooter.sub(*fix.target).norm()
		}
	}
	k, v := eventSide{pos: fix.shooter}, eventSide{pos: fix.target}
	var hitTime any
	if fix.estimatedVictim != nil {
		hitTime = fix.shot.TEnd
	}
	hit := eventSide{pos: fix.estimatedVictim}
	_, err := db.run("INSERT INTO firing_positions VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
		id, i, fix.reason, t, k.coord(0), k.coord(1), k.coord(2), v.coord(0), v.coord(1), v.coord(2),
		bearing, elevation, nullable(fix.heading), nullable(fix.pitch), nullable(fix.roll), distance, fix.gap, hitTime, hit.coord(0), hit.coord(1), hit.coord(2))
	return err
}

// Preserve original samples near firing and destruction. Outside those windows
// retain turns, starts/stops and small displacements without inventing points.
func (u *groundUnit) indexTrack(db groundDB, id string, windows []float64) error {
	last := -1
	window := 0
	moving := false
	for j, t := range u.T {
		if last >= 0 && u.T[last] == t {
			continue
		}
		for window < len(windows) && windows[window] < t-1000 {
			window++
		}
		near := window < len(windows) && windows[window] <= t+1000
		speed := 0.0
		if j > 0 && t > u.T[j-1] {
			speed = 1000 * math.Hypot(u.X[j]-u.X[j-1], u.Z[j]-u.Z[j-1]) / (t - u.T[j-1])
		}
		active := speed > 0.5
		if last >= 0 && !near && j+1 < u.n() && u.T[j+1]-t < 200 && active == moving {
			dt := t - u.T[last]
			dx, dz := u.X[j]-u.X[last], u.Z[j]-u.Z[last]
			turn := len(u.Heading) == u.n() && math.Abs(math.Remainder(u.Heading[j]-u.Heading[last], 360)) >= 3
			if !turn && dx*dx+dz*dz < 0.75*0.75 && dt < 1000 && (!active || dt < 250) {
				continue
			}
		}
		if _, err := db.run("INSERT INTO positions VALUES(?,?,?,?,?,?)", id, u.ID, t, u.X[j], u.Y[j], u.Z[j]); err != nil {
			return err
		}
		last = j
		moving = active
	}
	return nil
}
