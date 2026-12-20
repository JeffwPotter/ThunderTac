package main

import (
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
		if len(result.Cells) != 1 || result.Cells[0] != [4]int{-1, 0, 3260, 3260 * bit(all)} {
			t.Fatalf("negative coordinates, time gaps or team totals incorrect %+v", result.Cells)
		}
	}
}
