package main

import (
	"archive/zip"
	"crypto/sha256"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"time"
)

//go:embed analytics.sql
var analyticsSchema string

//go:embed ground_objectives.json
var briefingSnapshot []byte

type groundDB interface {
	rows(string, int, func([]int), ...any) error
	run(string, ...any) (int, error)
	close()
}

type groundManifest struct {
	Created string
	Format  string
	Schema  int
	Source  struct {
		SessionID        string
		ReplayVersion    int
		Complete, Server bool
	}
	Decoder struct{ Version string }
	Match   struct {
		Level, Mission, StartTimeUTC string
		Difficulty                   int
		TimePlayedS                  float64
		GroundInfo                   *matchGroundInfo
	}
}

// A mission path identifies a vehicle mode, not difficulty or completeness.
// Keep other recordings playable without counting them as verified RB sessions.
func (m groundManifest) replayMode() string {
	if m.Format != "wtr" || m.Schema != 1 || m.Match.Difficulty != 117 || !m.Source.Server || !m.Source.Complete ||
		!reHex16.MatchString(m.Source.SessionID) || m.Source.SessionID == "0000000000000000" {
		return "other"
	}
	mission := strings.ToLower(m.Match.Mission)
	switch {
	case strings.Contains(mission, "/tanks/"):
		return "ground"
	case strings.Contains(mission, "/planes/"):
		return "air"
	default:
		return "other"
	}
}

type groundFile struct {
	path, fingerprint string
	manifest          groundManifest
}

// Fingerprint only index inputs, ignoring archive timestamps and compression.
// Include the marker snapshot and extraction revision for automatic refresh.
func inspectGround(path string, markers []byte) (*groundFile, error) {
	z, err := zip.OpenReader(path)
	if err != nil {
		return nil, err
	}
	defer z.Close()
	h := sha256.New()
	fmt.Fprintf(h, "ground-v2:%x", sha256.Sum256(markers))
	var m groundManifest
	var inputBytes uint64
	seen := map[string]bool{}
	for _, f := range z.File {
		switch f.Name {
		case "manifest.json", "players.json", "units.json", "events.json", "map.json", "tracks.bin", "shots.json":
			if seen[f.Name] || f.UncompressedSize64 > 512<<20 || inputBytes+f.UncompressedSize64 > 768<<20 {
				return nil, fmt.Errorf("invalid or oversized entry %s", f.Name)
			}
			seen[f.Name] = true
			inputBytes += f.UncompressedSize64
			fmt.Fprintf(h, "/%s:%d:%d", f.Name, f.UncompressedSize64, f.CRC32)
		}
		if f.Name == "manifest.json" {
			r, err := f.Open()
			if err != nil {
				return nil, err
			}
			data, err := io.ReadAll(io.LimitReader(r, 2<<20))
			r.Close()
			if err != nil {
				return nil, err
			}
			if err = json.Unmarshal(data, &m); err != nil {
				return nil, err
			}
		}
	}
	if m.Format != "wtr" || m.Schema != 1 {
		return nil, errors.New("unsupported WTR manifest")
	}
	if m.replayMode() != "ground" {
		return nil, nil
	}
	m.Source.SessionID = strings.ToLower(m.Source.SessionID)
	return &groundFile{path, fmt.Sprintf("%x", h.Sum(nil)), m}, nil
}

func setupGround(db groundDB) error {
	v, err := db.run("PRAGMA user_version")
	if err != nil {
		return err
	}
	if v > 2 {
		return fmt.Errorf("newer ground database version %d", v)
	}
	if _, err = db.run("PRAGMA foreign_keys=ON"); err != nil {
		return err
	}
	if v == 2 {
		return nil
	}
	if _, err = db.run("BEGIN IMMEDIATE"); err != nil {
		return err
	}
	for _, q := range strings.Split(analyticsSchema, ";") {
		if strings.TrimSpace(q) == "" {
			continue
		}
		if _, err = db.run(q); err != nil {
			return err
		}
	}
	if _, err = db.run("PRAGMA user_version=2"); err != nil {
		return err
	}
	_, err = db.run("COMMIT")
	return err
}

type groundIndexer struct {
	dir, catalog string
	seen         map[string]string
}

func (g *groundIndexer) scan() error {
	if err := os.MkdirAll(g.dir, 0755); err != nil {
		return err
	}
	paths, err := filepath.Glob(filepath.Join(g.dir, "*.wtr"))
	if err != nil {
		return err
	}
	database := filepath.Join(g.dir, "ground.sqlite")
	markerPath := filepath.Join(g.catalog, "ground_objectives.json")
	if _, err = os.Stat(database); err != nil || g.seen == nil {
		g.seen = map[string]string{}
	}
	markerStamp := stamp(markerPath)
	var changed []string
	for _, path := range paths {
		if g.seen[path] != stamp(path)+markerStamp {
			changed = append(changed, path)
		}
	}
	if len(changed) == 0 {
		return nil
	}
	markers, err := os.ReadFile(markerPath)
	var catalog struct{ Missions map[string][]groundArea }
	if err != nil || json.Unmarshal(markers, &catalog) != nil || len(catalog.Missions) == 0 {
		markers = briefingSnapshot
		if err = json.Unmarshal(markers, &catalog); err != nil {
			return err
		}
	}
	db, err := openGroundDB(database)
	if err != nil {
		return err
	}
	defer db.close()
	if err = setupGround(db); err != nil {
		return err
	}
	var issues []error
	for _, path := range changed {
		sv := stamp(path) + markerStamp
		item, err := inspectGround(path, markers)
		if err == nil && item != nil {
			var indexed bool
			indexed, err = item.index(db, catalog.Missions[strings.ToLower(item.manifest.Match.Mission)])
			if indexed {
				log.Printf("Ground RB indexed %s", item.manifest.Source.SessionID)
			}
		}
		if err != nil {
			issues = append(issues, fmt.Errorf("%s: %w", filepath.Base(path), err))
			continue
		}
		g.seen[path] = sv
	}
	return errors.Join(issues...)
}

func (g *groundIndexer) watch(wake <-chan struct{}) {
	if runtime.GOOS != "windows" {
		return
	}
	tick := time.NewTicker(30 * time.Second)
	defer tick.Stop()
	for {
		if err := g.scan(); err != nil {
			log.Printf("Ground RB index: %v", err)
		}
		select {
		case <-wake:
		case <-tick.C:
		}
	}
}

func (f *groundFile) index(db groundDB, areas []groundArea) (bool, error) {
	id := f.manifest.Source.SessionID
	if _, err := db.run("BEGIN IMMEDIATE"); err != nil {
		return false, err
	}
	committed := false
	defer func() {
		if !committed {
			db.run("ROLLBACK")
		}
	}()
	// Never let an older conversion without ratings overwrite an enriched one.
	same, err := db.run("SELECT count(*) FROM matches WHERE session_id=? AND (fingerprint=? OR enriched>? OR (enriched=? AND converted_utc>?))", id, f.fingerprint, bit(f.manifest.Match.GroundInfo != nil), bit(f.manifest.Match.GroundInfo != nil), f.manifest.Created)
	if err != nil || same != 0 {
		return false, err
	}
	if _, err = db.run("DELETE FROM matches WHERE session_id=?", id); err != nil {
		return false, err
	}
	if err = f.insert(db, areas); err != nil {
		return false, err
	}
	_, err = db.run("COMMIT")
	committed = err == nil
	return committed, err
}

type matchGroundInfo struct {
	WinningTeam                    *int
	WinnerConfidence, WinnerSignal string
	TeamSizes, AwardRecipients     map[int]int
	ObservedLowBR, ObservedHighBR  *float64
	RatedPlayers                   int
}
