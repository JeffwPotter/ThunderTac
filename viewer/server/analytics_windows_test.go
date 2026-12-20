package main

import (
	"archive/zip"
	"fmt"
	"os"
	"path/filepath"
	"testing"
)

func TestGroundIndexTransaction(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "sample.wtr")
	write := func(name, mission string, complete bool, unit int) {
		t.Helper()
		f, err := os.Create(path)
		if err != nil {
			t.Fatal(err)
		}
		z := zip.NewWriter(f)
		for key, value := range map[string]string{
			"manifest.json": fmt.Sprintf(`{"format":"wtr","schema":1,"source":{"server":true,"complete":%t,"sessionId":"000000000000abcd"},"match":{"difficulty":117,"mission":"%s"}}`, complete, mission),
			"players.json":  fmt.Sprintf(`[{"name":%q,"team":1,"slot":0,"vehicles":[%d]}]`, name, unit),
			"units.json":    `[{"id":0,"kind":"ground","player":0,"samples":1,"columns":[{"name":"t","count":1},{"name":"x","count":1},{"name":"y","count":1},{"name":"z","count":1}]}]`,
			"events.json":   `[{"type":"kill","victim":0}]`, "map.json": `{}`, "tracks.bin": "\x00\x00\x00\x00",
		} {
			w, err := z.Create(key)
			if err != nil {
				t.Fatal(err)
			}
			if _, err = w.Write([]byte(value)); err != nil {
				t.Fatal(err)
			}
		}
		if err = z.Close(); err != nil {
			t.Fatal(err)
		}
		if err = f.Close(); err != nil {
			t.Fatal(err)
		}
	}
	scan := func() error { return (&groundIndexer{dir: dir, catalog: dir}).scan() }
	check := func(q string, n int) {
		t.Helper()
		db, err := openGroundDB(filepath.Join(dir, "ground.sqlite"))
		if err != nil {
			t.Fatal(err)
		}
		defer db.close()
		if got, err := db.run(q); err != nil || got != n {
			t.Fatalf("%s got %d want %d err %v", q, got, n, err)
		}
	}
	for _, tc := range []struct {
		mission  string
		complete bool
	}{{"/air/test", true}, {"/tanks/test", false}} {
		write("skip", tc.mission, tc.complete, 0)
		if err := scan(); err != nil {
			t.Fatal(err)
		}
		check("SELECT count(*) FROM matches", 0)
	}
	write("O'Brien", "/tanks/test", true, 0)
	if err := scan(); err != nil {
		t.Fatal(err)
	}
	if err := scan(); err != nil {
		t.Fatal(err)
	}
	check("SELECT count(*) FROM players WHERE name='O''Brien' AND lineup_br IS NULL", 1)
	write("bad", "/tanks/test", true, 100)
	if scan() == nil {
		t.Fatal("invalid replacement accepted")
	}
	check("SELECT count(*) FROM players WHERE name='O''Brien'", 1)
	check("SELECT count(*) FROM positions", 1)
	write("updated", "/tanks/test", true, 0)
	if err := scan(); err != nil {
		t.Fatal(err)
	}
	check("SELECT count(*) FROM players WHERE name='updated'", 1)
	check("SELECT count(*) FROM engagements WHERE distance_m IS NULL", 1)
	check("SELECT count(*) FROM positions", 1)
}

// Optional offline integration test. Uses the real converter and publish hook.
func TestGroundImport(t *testing.T) {
	raw := os.Getenv("WTRV_GROUND_ZIP")
	if raw == "" {
		t.Skip("set WTRV_GROUND_ZIP and WTRV_DECODER")
	}
	dir := t.TempDir()
	f := newFetcher(dir, os.Getenv("WTRV_DECODER"))
	notified := 0
	f.onImport = func() {
		notified++
		if err := (&groundIndexer{dir: dir, catalog: dir}).scan(); err != nil {
			t.Fatal(err)
		}
	}
	if err := f.convert("imported", raw); err != nil {
		t.Fatal(err)
	}
	if notified != 1 {
		t.Fatalf("import notifications %d", notified)
	}
	db, err := openGroundDB(filepath.Join(dir, "ground.sqlite"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.close()
	if n, err := db.run("SELECT count(*) FROM matches WHERE enriched=1"); err != nil || n != 1 {
		t.Fatalf("enriched matches %d, err %v", n, err)
	}
}
