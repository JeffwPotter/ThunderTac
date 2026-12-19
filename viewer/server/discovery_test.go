package main

import (
	"encoding/binary"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func sampleHeader(id uint64, start uint32) []byte {
	b := make([]byte, 1300)
	le := binary.LittleEndian
	le.PutUint32(b, 0x1000ace5)
	le.PutUint32(b[4:], 101431)
	copy(b[8:], "levels/spain.bin")
	copy(b[396:], "spain_alt_BfD_norespawn")
	le.PutUint32(b[684:], 1250)
	le.PutUint64(b[732:], id)
	le.PutUint32(b[908:], start)
	return b
}

func TestDiscoverRecent(t *testing.T) {
	dir := t.TempDir()
	write := func(name string, b []byte) {
		if err := os.WriteFile(filepath.Join(dir, name), b, 0600); err != nil {
			t.Fatal(err)
		}
	}
	const start = 1790000000
	write("a.wrpl", sampleHeader(0xabc, start+4))
	write("b.WRPL", sampleHeader(0xabc, start))
	write("c.wrpl", sampleHeader(0xdef, start+10))
	write("zero.wrpl", sampleHeader(0, start))
	write("short.wrpl", []byte("bad"))
	write("unrelated.zip", sampleHeader(42, start))
	pending := sampleHeader(1, start+30)
	binary.LittleEndian.PutUint32(pending[684:], 0)
	write("recording.wrpl", pending)
	old := sampleHeader(2, start)
	binary.LittleEndian.PutUint32(old[4:], 0x18b5b)
	write("legacy.wrpl", old)
	bad := sampleHeader(3, start)
	bad[0] = 0
	write("bad.wrpl", bad)
	idx := libraryIndex([]sessionInfo{{ID: "abc"}, {ID: "renamed", SourceID: "0000000000000def"}})
	d := discover([]string{dir}, idx)
	if len(d.Battles) != 2 || d.Skipped != 5 || d.Duplicates != 1 {
		t.Fatalf("%+v", d)
	}
	first, second := d.Battles[0], d.Battles[1]
	if first.LibraryID != "renamed" || first.Level != "spain" || first.ID != "0000000000000def" || second.LibraryID != "abc" || second.Start.Unix() != start {
		t.Fatalf("%+v", d)
	}
	write("recording.wrpl", sampleHeader(1, start+30))
	if next := discover([]string{dir}, idx); len(next.Battles) != 3 || next.Battles[0].ID != "0000000000000001" {
		t.Fatal(next)
	}
}

func TestDiscoverSteam(t *testing.T) {
	base := t.TempDir()
	t.Setenv("ProgramFiles(x86)", base)
	t.Setenv("ProgramFiles", "")
	t.Setenv("LOCALAPPDATA", "")
	steam := filepath.Join(base, "Steam", "steamapps")
	library := filepath.Join(base, "Second Library")
	want := filepath.Join(library, "steamapps", "common", "War Thunder", "Replays")
	for _, p := range []string{steam, want} {
		if err := os.MkdirAll(p, 0700); err != nil {
			t.Fatal(err)
		}
	}
	vdf := "\t\"path\"\t\"" + strings.ReplaceAll(library, `\`, `\\`) + "\"\r\n"
	if err := os.WriteFile(filepath.Join(steam, "libraryfolders.vdf"), []byte(vdf), 0600); err != nil {
		t.Fatal(err)
	}
	if got := replayFolders(""); len(got) != 1 || got[0] != want {
		t.Fatal(got)
	}
	if got := replayFolders(base); len(got) != 1 || got[0] != base {
		t.Fatal(got)
	}
}
