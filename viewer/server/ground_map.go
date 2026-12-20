package main

import (
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"os"
	"path/filepath"
	"sort"
)

type openingTrack struct {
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
	if err = readCombatCells(db, filter, id, &out); err != nil {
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
	err = db.rows(fmt.Sprintf(query, filter), 7, func(row []int) {
		team := row[2] - 1
		out.Samples[team]++
		if !valid || last[0] != row[0] || last[1] != row[1] {
			out.Spawns[team]++
			start = row[4]
			if row[3] == 1 {
				out.Routes = append(out.Routes, openingTrack{Team: row[2]})
			}
		} else if dt := row[4] - last[4]; dt > 0 && dt <= 2000 {
			// Charge observed time to the preceding cell. Never give a stationary
			// player credit for a recording gap or extrapolate past the final sample.
			key := [2]int{int(math.Floor(float64(last[5]) / 50)), int(math.Floor(float64(last[6]) / 50))}
			ms := cells[key]
			ms[team] += dt
			cells[key] = ms
		}
		if row[3] == 1 && row[4]-start <= 120000 {
			route := &out.Routes[len(out.Routes)-1]
			route.Points = append(route.Points, [3]int{row[5], row[6], row[4] - start})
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
func readCombatCells(db groundDB, filter, id string, out *groundMap) error {
	for side, role := range []string{"killer", "victim"} {
		other := "killer"
		if side == 0 {
			other = "victim"
		}
		// SQLite casts towards zero. Subtract one for negative fractional indices.
		const query = `WITH events AS (
 SELECT (CASE WHEN %[4]d=0 THEN coalesce(f.shooter_x,e.killer_x) ELSE e.victim_x END)*2 AS east,
 (CASE WHEN %[4]d=0 THEN coalesce(f.shooter_z,e.killer_z) ELSE e.victim_z END)*2 AS north,p.team,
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
		err := db.rows(fmt.Sprintf(query, role, other, filter, side), 6, func(r []int) {
			out.Combat = append(out.Combat, [7]int{r[0], r[1], r[2], side, r[3], r[4], r[5]})
		}, id)
		if err != nil {
			return err
		}
	}
	return nil
}
