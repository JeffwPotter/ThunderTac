package main

import (
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

// Interpolate only across short, observed intervals. In particular, the
// sample after 120 seconds normally falls outside the route payload.
func (r *openingTrack) addPoint(x, z, ms int) {
	if n := len(r.Points); n > 0 {
		prev := r.Points[n-1]
		for _, at := range [...]int{30000, 60000, 120000} {
			if prev[2] < at && ms > at && at-prev[2] <= 1000 && ms-at <= 1000 {
				coord := func(a, b int) int { return a + int(math.Round(float64(b-a)*float64(at-prev[2])/float64(ms-prev[2]))) }
				r.Points = append(r.Points, [3]int{coord(prev[0], x), coord(prev[1], z), at})
			}
		}
	}
	if ms <= 120000 {
		r.Points = append(r.Points, [3]int{x, z, ms})
	}
}

type openingTrack struct {
	Jon    bool
	Result int   // +1 verified win, -1 verified loss, zero unknown
	Kills  []int // elapsed ms, opposing ground players on this life
	Match  int
	Team   int
	Points [][3]int // x and z in centimetres, elapsed milliseconds
}
type geometryReport struct {
	Version                     int
	Session, Fingerprint, Level string
	Water                       float64
	Stats                       json.RawMessage
	Paths                       json.RawMessage
}

// Reports are optional local products. Never attach one to a different
// conversion, or mix a single replay's paths into mission totals.
func readGeometry(db groundDB, dir, id string) *geometryReport {
	name := filepath.Join(dir, id+".geometry.json")
	info, err := os.Stat(name)
	if err != nil || info.Size() > 8<<20 {
		return nil
	}
	b, err := os.ReadFile(name)
	var report geometryReport
	if err != nil || json.Unmarshal(b, &report) != nil || report.Version != 1 || report.Session != id || len(report.Paths) == 0 || report.Paths[0] != '[' || len(report.Stats) == 0 || report.Stats[0] != '{' {
		return nil
	}
	n, err := db.run("SELECT count(*) FROM matches WHERE session_id=? AND fingerprint=? AND map=?", id, report.Fingerprint, report.Level)
	if err != nil || n != 1 {
		return nil
	}
	return &report
}

type groundMap struct {
	Sides      []string
	Geometry   *geometryReport `json:"Geometry,omitempty"`
	Matches    int
	CellMetres float64
	Combat     [][7]int // half-metre east/north, team, 0 kill or 1 death, total, ground PvP subset, shot quality
	Samples    [2]int
	Spawns     [2]int
	Cells      [][4]int // half-metre east and north grid indices, milliseconds for each team
	Routes     []openingTrack
	Objectives [][2]int
}

func (g *groundIndexer) mapHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	id := r.PathValue("id")
	if !reHex16.MatchString(id) {
		http.Error(w, "Invalid session ID", 400)
		return
	}
	path := filepath.Join(g.dir, "ground.sqlite")
	if _, err := os.Stat(path); err != nil {
		http.Error(w, "Index unavailable", 503)
		return
	}
	db, err := openGroundDB(path)
	if err != nil {
		http.Error(w, "Cannot open Ground RB index", 503)
		return
	}
	defer db.close()
	result, err := readGroundMap(db, id, r.URL.Query().Get("scope") == "mission")
	if err != nil {
		http.Error(w, "Cannot read Ground RB index", 503)
		return
	}
	if result.Matches == 0 {
		http.Error(w, "Match not indexed", 404)
		return
	}
	if r.URL.Query().Get("scope") != "mission" {
		result.Geometry = readGeometry(db, g.dir, id)
	}
	writeJSON(w, result)
}

func readGroundMap(db groundDB, id string, mission bool) (groundMap, error) {
	out := groundMap{CellMetres: 0.5}
	if _, err := db.run("BEGIN"); err != nil {
		return out, err
	}
	defer db.run("ROLLBACK")
	filter := "m.session_id=?"
	if mission {
		filter = "(m.map,m.mission)=(SELECT map,mission FROM matches WHERE session_id=?)"
	}
	n, err := db.run("SELECT count(*) FROM matches m WHERE "+filter, id)
	if err != nil || n == 0 {
		return out, err
	}
	out.Matches = n
	err = db.rows("SELECT round(x),round(z) FROM objectives WHERE session_id=? ORDER BY name", 2, func(row []int) {
		out.Objectives = append(out.Objectives, [2]int{row[0], row[1]})
	}, id)
	if err != nil {
		return out, err
	}
	// Replay team numbers can reverse. Project each match's two spawn
	// centroids onto the same axis before combining any team statistics.
	tracks := map[[2]int]*openingTrack{}
	type centre struct{ x, z, n float64 }
	centres := map[int][2]centre{}
	const first = `SELECT m.rowid,s.unit,p.team,p.user_id=?,
 CASE WHEN m.winner_confidence='high' AND m.winner IN (1,2) THEN CASE WHEN m.winner=p.team THEN 1 ELSE -1 END ELSE 0 END,
 round(pos.x),round(pos.z),coalesce(e.t_ms-pos.t_ms,-1)
 FROM matches m JOIN spawns s USING(session_id) JOIN players p USING(session_id,slot)
 JOIN positions pos USING(session_id,unit)
 LEFT JOIN engagements e ON e.session_id=s.session_id AND e.killer_unit=s.unit AND e.team_kill=0 AND e.victim_kind='ground'
 AND EXISTS(SELECT 1 FROM players v WHERE v.session_id=e.session_id AND v.slot=e.victim_slot AND v.team=3-p.team)
 WHERE s.spawn_no=1 AND p.team IN (1,2) AND %s AND pos.t_ms=(SELECT min(t_ms) FROM positions WHERE session_id=s.session_id AND unit=s.unit)`
	err = db.rows(fmt.Sprintf(first, filter), 8, func(r []int) {
		key := [2]int{r[0], r[1]}
		if tracks[key] == nil {
			tracks[key] = &openingTrack{Match: r[0], Jon: r[3] == 1, Result: r[4]}
			cs := centres[r[0]]
			c := &cs[r[2]-1]
			c.x += float64(r[5])
			c.z += float64(r[6])
			c.n++
			centres[r[0]] = cs
		}
		if r[7] >= 0 {
			tracks[key].Kills = append(tracks[key].Kills, r[7])
		}
	}, "8760634", id) // BPA_Jon's stable player ID, independent of display name
	if err != nil {
		return out, err
	}
	teamExpr := "p.team"
	if mission {
		vectors := map[int][2]float64{}
		var horizontal, vertical float64
		for k, pair := range centres {
			a, b := pair[0], pair[1]
			if a.n*b.n == 0 {
				continue
			}
			dx, dz := a.x/a.n-b.x/b.n, a.z/a.n-b.z/b.n
			vectors[k] = [2]float64{dx, dz}
			horizontal += math.Abs(dx)
			vertical += math.Abs(dz)
		}
		if len(vectors) == n {
			out.Sides = []string{"North", "South"}
			if horizontal > vertical {
				out.Sides = []string{"West", "East"}
			}
			var swaps []string
			for k, v := range vectors {
				if (horizontal > vertical && v[0] > 0) || (horizontal <= vertical && v[1] < 0) {
					swaps = append(swaps, fmt.Sprint(k))
				}
			}
			sort.Strings(swaps)
			if len(swaps) > 0 {
				teamExpr = "(CASE WHEN m.rowid IN (" + strings.Join(swaps, ",") + ") THEN 3-p.team ELSE p.team END)"
			}
		}
	}
	if err = readCombatCells(db, filter, id, teamExpr, &out); err != nil {
		return out, err
	}
	cells := map[[2]int][2]int{}
	var last [7]int
	valid := false
	// Floor to centimetres before grouping so negative positions and cell boundaries stay exact.
	const query = `SELECT m.rowid,s.unit,p.team,s.spawn_no,pos.t_ms,CAST(pos.x*100 AS INTEGER)-(pos.x*100<CAST(pos.x*100 AS INTEGER)),
 CAST(pos.z*100 AS INTEGER)-(pos.z*100<CAST(pos.z*100 AS INTEGER))
 FROM matches m JOIN spawns s USING(session_id)
 JOIN players p USING(session_id,slot)
 JOIN positions pos USING(session_id,unit)
 WHERE p.team IN (1,2) AND %s ORDER BY m.session_id,s.unit,pos.t_ms`
	start := 0
	err = db.rows(fmt.Sprintf(strings.Replace(query, "p.team", teamExpr, 1), filter), 7, func(row []int) {
		team := row[2] - 1
		out.Samples[team]++
		if !valid || last[0] != row[0] || last[1] != row[1] {
			out.Spawns[team]++
			start = row[4]
			if row[3] == 1 {
				track := *tracks[[2]int{row[0], row[1]}]
				track.Team = row[2]
				out.Routes = append(out.Routes, track)
			}
		} else if dt := row[4] - last[4]; dt > 0 && dt <= 2000 {
			// Charge observed time to the preceding cell. Never give a stationary
			// player credit for a recording gap or extrapolate past the final sample.
			key := [2]int{int(math.Floor(float64(last[5]) / 50)), int(math.Floor(float64(last[6]) / 50))}
			ms := cells[key]
			ms[team] += dt
			cells[key] = ms
		}
		if row[3] == 1 && row[4]-start <= 121000 {
			route := &out.Routes[len(out.Routes)-1]
			route.addPoint(row[5], row[6], row[4]-start)
		}
		copy(last[:], row)
		valid = true
	}, id)
	for key, ms := range cells {
		out.Cells = append(out.Cells, [4]int{key[0], key[1], ms[0], ms[1]})
	}
	sort.Slice(out.Cells, func(i, j int) bool {
		a, b := out.Cells[i], out.Cells[j]
		if a[0] != b[0] {
			return a[0] < b[0]
		}
		return a[1] < b[1]
	})
	return out, err
}

// Attribute each side independently. A missing attacker position must not
// discard a known death, or put a phantom kill at the origin.
func readCombatCells(db groundDB, filter, id, teamExpr string, out *groundMap) error {
	for side, role := range []string{"killer", "victim"} {
		other := "killer"
		if side == 0 {
			other = "victim"
		}
		// SQLite casts towards zero. Subtract one for negative fractional indices.
		const query = `WITH events AS (
 SELECT (CASE WHEN %[4]d=0 THEN coalesce(f.shooter_x,e.killer_x) ELSE e.victim_x END)*2 AS east,
 (CASE WHEN %[4]d=0 THEN coalesce(f.shooter_z,e.killer_z) ELSE e.victim_z END)*2 AS north,p.team AS team,
 CASE f.attribution WHEN 'aligned' THEN 2 WHEN 'matched' THEN 1 ELSE 0 END AS quality,
   CASE WHEN e.team_kill=0 AND e.%[2]s_kind='ground' AND opponent.team=3-p.team THEN 1 ELSE 0 END AS duel
 FROM matches m JOIN engagements e USING(session_id) LEFT JOIN firing_positions f USING(session_id,event_no)
 JOIN spawns s ON s.session_id=m.session_id AND s.unit=e.%[1]s_unit
 JOIN players p ON p.session_id=m.session_id AND p.slot=s.slot
 LEFT JOIN players opponent ON opponent.session_id=m.session_id AND opponent.slot=e.%[2]s_slot
 WHERE %[3]s AND p.team IN (1,2) AND e.%[1]s_kind='ground'
 AND east IS NOT NULL AND north IS NOT NULL
 AND (%[4]d=1 OR (e.team_kill=0 AND (opponent.team IS NULL OR opponent.team<>p.team)))
 )
 SELECT CAST(east AS INTEGER)-(east<CAST(east AS INTEGER)),
 CAST(north AS INTEGER)-(north<CAST(north AS INTEGER)),team,count(*),sum(duel),quality
 FROM events GROUP BY 1,2,3,6 ORDER BY 1,2,3,6`
		err := db.rows(fmt.Sprintf(strings.Replace(query, "p.team", teamExpr, 1), role, other, filter, side), 6, func(r []int) {
			out.Combat = append(out.Combat, [7]int{r[0], r[1], r[2], side, r[3], r[4], r[5]})
		}, id)
		if err != nil {
			return err
		}
	}
	return nil
}

// Pick only anchors that exist in the index. A newer pending import must
// not hide a playable layout. Totals include retained historical matches.
func groundLayouts(dir string, list []sessionInfo) []sessionInfo {
	out := []sessionInfo{}
	path := filepath.Join(dir, "ground.sqlite")
	if _, err := os.Stat(path); err != nil {
		return out
	}
	db, err := openGroundDB(path)
	if err != nil {
		return out
	}
	defer db.close()
	for _, item := range list {
		if item.Mode != "ground" {
			continue
		}
		count, err := db.run(`SELECT count(*) FROM matches WHERE (map,mission)=(SELECT map,mission FROM matches WHERE session_id=? AND map=? AND mission=?)`, item.SourceID, item.Level, item.Mission)
		if err == nil && count > 0 {
			item.LayoutCount = count
			out = append(out, item)
		}
	}
	return out
}
