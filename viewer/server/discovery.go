package main

import (
	"encoding/binary"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
)

// Use only configured paths and Steam's library index. The HTTP client cannot
// choose directories or request arbitrary files from the filesystem.
var steamPathLine = regexp.MustCompile(`(?im)^\s*"path"\s*"([^"]+)"`)

func replayFolders(override string) []string {
	if override != "" {
		return []string{override}
	}
	var dirs []string
	seen := map[string]bool{}
	add := func(p string) {
		p = filepath.Clean(p)
		key := strings.ToLower(p)
		if seen[key] {
			return
		}
		seen[key] = true
		if info, err := os.Stat(p); err == nil && info.IsDir() {
			dirs = append(dirs, p)
		}
	}
	for _, name := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
		base := os.Getenv(name)
		if base == "" {
			continue
		}
		add(filepath.Join(base, "War Thunder", "Replays"))
		steam := filepath.Join(base, "Steam", "steamapps")
		add(filepath.Join(steam, "common", "War Thunder", "Replays"))
		data, err := os.ReadFile(filepath.Join(steam, "libraryfolders.vdf"))
		if err != nil {
			continue
		}
		for _, m := range steamPathLine.FindAllSubmatch(data, -1) {
			library := strings.ReplaceAll(string(m[1]), `\\`, `\`)
			if filepath.IsAbs(library) {
				add(filepath.Join(library, "steamapps", "common", "War Thunder", "Replays"))
			}
		}
	}
	return dirs
}

type battle struct {
	ID        string    `json:"id"`
	Level     string    `json:"level"`
	Mission   string    `json:"mission"`
	Start     time.Time `json:"start"`
	LibraryID string    `json:"libraryId,omitempty"`
}
type discovery struct {
	Folders    []string `json:"folders"`
	Battles    []battle `json:"battles"`
	Skipped    int      `json:"skipped"`
	Duplicates int      `json:"duplicates"`
}

// Read just the modern WRPL header. A nonzero results offset inside the file
// is the completion signal. Older layouts move the ID and timestamp fields.
func localBattle(path string) (battle, bool) {
	f, err := os.Open(path)
	if err != nil {
		return battle{}, false
	}
	defer f.Close()
	var b [1234]byte
	if _, err := io.ReadFull(f, b[:]); err != nil {
		return battle{}, false
	}
	le := binary.LittleEndian
	if le.Uint32(b[:]) != 0x1000ace5 || le.Uint32(b[4:]) < 0x18c1c {
		return battle{}, false
	}
	end := int64(le.Uint32(b[684:]))
	info, err := f.Stat()
	if err != nil || end < int64(len(b)) || end >= info.Size() {
		return battle{}, false
	}
	id := le.Uint64(b[732:])
	start := le.Uint32(b[908:])
	field := func(p []byte) string { v, _, _ := strings.Cut(string(p), "\x00"); return v }
	level := levelName(field(b[8:136]))
	if id == 0 || start < 1262304000 || level == "" {
		return battle{}, false
	}
	return battle{ID: fmt.Sprintf("%016x", id), Level: level, Mission: field(b[396:524]), Start: time.Unix(int64(start), 0).UTC()}, true
}

func libraryIndex(list []sessionInfo) map[string]string {
	ids := map[string]string{}
	for _, s := range list {
		key := s.SourceID
		if key == "" {
			key = s.ID
		}
		if len(key) > 0 && len(key) <= 16 {
			padded := strings.Repeat("0", 16-len(key)) + strings.ToLower(key)
			if reHex16.MatchString(padded) {
				ids[padded] = s.ID
			}
		}
	}
	return ids
}

func discover(dirs []string, library map[string]string) discovery {
	out := discovery{Folders: []string{}, Battles: []battle{}}
	byID := map[string]battle{}
	for _, dir := range dirs {
		entries, err := os.ReadDir(dir)
		if err != nil {
			continue
		}
		out.Folders = append(out.Folders, dir)
		for _, e := range entries {
			if !e.Type().IsRegular() || !strings.EqualFold(filepath.Ext(e.Name()), ".wrpl") {
				continue
			}
			b, ok := localBattle(filepath.Join(dir, e.Name()))
			if !ok {
				out.Skipped++
				continue
			}
			if prev, exists := byID[b.ID]; exists {
				out.Duplicates++
				if !b.Start.Before(prev.Start) {
					continue
				}
			}
			b.LibraryID = library[b.ID]
			byID[b.ID] = b
		}
	}
	for _, b := range byID {
		out.Battles = append(out.Battles, b)
	}
	sort.Slice(out.Battles, func(i, j int) bool {
		a, b := out.Battles[i], out.Battles[j]
		if a.Start.Equal(b.Start) {
			return a.ID < b.ID
		}
		return a.Start.After(b.Start)
	})
	return out
}
