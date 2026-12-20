package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestGroundMapScopeAndGaps(t *testing.T) {
	db, err := openGroundDB(filepath.Join(t.TempDir(), "maps.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.close()
	if err = setupGround(db); err != nil {
		t.Fatal(err)
	}
	run := func(q string, args ...any) {
		t.Helper()
		if _, err := db.run(q, args...); err != nil {
			t.Fatal(err)
		}
	}
	for i, mission := range []string{"same", "same", "other"} {
		run("INSERT INTO matches(session_id,map,mission,fingerprint,enriched) VALUES(?, 'sweden', ?, 'x', 1)", i, mission)
		run("INSERT INTO players(session_id,slot,team) VALUES(?,0,?)", i, i%2+1)
		run("INSERT INTO spawns(session_id,unit,slot,spawn_no) VALUES(?,1,0,1),(?,2,0,2)", i, i)
		for _, ms := range []int{0, 1010, 119000, 120000, 121000} {
			run("INSERT INTO positions VALUES(?,1,?,-0.001,0,24.998)", i, ms)
		}
		run("INSERT INTO positions VALUES(?,2,500,-25,0,0),(?,2,750,-25,0,0)", i, i)
		run("INSERT INTO players(session_id,slot,team) VALUES(?,1,?)", i, 2-i%2)
		run("INSERT INTO spawns(session_id,unit,slot,spawn_no) VALUES(?,3,1,1)", i)
		// An opposing ground kill, a team kill and a death with an unlocated attacker.
		run(`INSERT INTO engagements(session_id,event_no,killer_unit,victim_unit,killer_slot,victim_slot,killer_kind,victim_kind,team_kill,killer_x,killer_z,victim_x,victim_z)
        VALUES(?,1,1,3,0,1,'ground','ground',0,-0.01,50,120,-50),
              (?,2,1,2,0,0,'ground','ground',1,70,80,120,-50),
              (?,3,1,3,0,1,'ground','ground',0,NULL,NULL,120,-50)`, i, i, i)
	}
	for _, all := range []bool{false, true} {
		result, err := readGroundMap(db, "0", all)
		if err != nil {
			t.Fatal(err)
		}
		count := 1 + bit(all)
		if result.Matches != count || len(result.Routes) != count || len(result.Routes[0].Points) != 4 || result.Routes[0].Points[3][2] != 120000 {
			t.Fatalf("scope or route mismatch %+v", result)
		}
		if all {
			if len(result.Combat) != 4 || result.Combat[2] != [7]int{240, -100, 1, 1, 3, 2, 0} {
				t.Fatalf("mission combat totals %v", result.Combat)
			}
		} else if len(result.Combat) != 3 || result.Combat[0] != [7]int{-1, 100, 1, 0, 1, 1, 0} || result.Combat[1] != [7]int{240, -100, 1, 1, 1, 0, 0} || result.Combat[2] != [7]int{240, -100, 2, 1, 2, 2, 0} {
			t.Fatalf("incorrect location or team %v", result.Combat)
		}
		if len(result.Cells) != 2 || result.Cells[0] != [4]int{-50, 0, 250, 250 * bit(all)} || result.Cells[1] != [4]int{-1, 49, 3010, 3010 * bit(all)} {
			t.Fatalf("negative coordinates, time gaps or team totals incorrect %+v", result.Cells)
		}
	}
}

func TestGeometryBoundToIndexedConversion(t *testing.T) {
	dir := t.TempDir()
	db, err := openGroundDB(filepath.Join(dir, "ground.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.close()
	if err = setupGround(db); err != nil {
		t.Fatal(err)
	}
	if _, err = db.run("INSERT INTO matches(session_id,map,mission,fingerprint,enriched) VALUES('abc','sinai','dom','stamp',1)"); err != nil {
		t.Fatal(err)
	}
	if readGeometry(db, dir, "abc") != nil {
		t.Fatal("unexpected geometry")
	}
	data := []byte(`{"version":1,"session":"abc","level":"sinai","fingerprint":"stamp","paths":[],"stats":{}}`)
	if err = os.WriteFile(filepath.Join(dir, "abc.geometry.json"), data, 0600); err != nil {
		t.Fatal(err)
	}
	if readGeometry(db, dir, "abc") == nil {
		t.Fatal("missing geometry")
	}
	if _, err = db.run("UPDATE matches SET fingerprint='new'"); err != nil {
		t.Fatal(err)
	}
	if readGeometry(db, dir, "abc") != nil {
		t.Fatal("stale geometry")
	}
}

func TestOpeningCheckpoint(t *testing.T) {
	var route openingTrack
	route.addPoint(-100, 0, 29900)
	route.addPoint(100, 200, 30100)
	route.addPoint(500, 500, 62000)
	route.addPoint(100, 200, 119800)
	route.addPoint(400, 500, 120100)
	if len(route.Points) != 6 || route.Points[1] != [3]int{0, 100, 30000} || route.Points[5] != [3]int{300, 400, 120000} {
		t.Fatalf("checkpoint interpolation or gap handling: %v", route.Points)
	}
}

func TestGroundOpeningSides(t *testing.T) {
	db, err := openGroundDB(filepath.Join(t.TempDir(), "sides.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.close()
	if err = setupGround(db); err != nil {
		t.Fatal(err)
	}
	run := func(sql string, args ...any) {
		t.Helper()
		if _, err := db.run(sql, args...); err != nil {
			t.Fatal(err)
		}
	}
	for i := 1; i <= 2; i++ {
		run("INSERT INTO matches(session_id,map,mission,winner,winner_confidence,fingerprint,enriched) VALUES(?,'m','layout',?,'high','x',1)", i, i)
		for unit := 1; unit <= 2; unit++ {
			team := i
			if unit == 2 {
				team = 3 - i
			}
			run("INSERT INTO players(session_id,slot,team,user_id) VALUES(?,?,?,?)", i, unit, team, 8760633+unit)
			run("INSERT INTO spawns(session_id,unit,slot,spawn_no) VALUES(?,?,?,1)", i, unit, unit)
			run("INSERT INTO positions VALUES(?,?,500,0,0,?)", i, unit, 300-200*unit)
		}
		run("INSERT INTO engagements(session_id,event_no,t_ms,killer_unit,victim_slot,victim_kind,team_kill) VALUES(?,1,60501,1,2,'ground',0),(?,2,80000,1,1,'ground',1)", i, i)
	}
	m, err := readGroundMap(db, "1", true)
	if err != nil {
		t.Fatal(err)
	}
	if len(m.Routes) != 4 || len(m.Sides) != 2 || m.Sides[0] != "North" {
		t.Fatalf("sides: %+v", m)
	}
	for _, r := range m.Routes {
		if r.Jon && (r.Team != 1 || r.Result != 1 || len(r.Kills) != 1 || r.Kills[0] != 60001) || !r.Jon && (r.Team != 2 || r.Result != -1 || len(r.Kills) > 0) {
			t.Fatalf("incorrect route %+v", r)
		}
	}
}
