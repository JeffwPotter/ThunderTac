package main

import (
	"encoding/binary"
	"math"
	"os"
	"path/filepath"
	"testing"
)

func TestIrregularObstacleUsesSurfaceOrNothing(t *testing.T) {
	var raw [52]byte
	for i, x := range []float32{32, 20, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1} {
		binary.LittleEndian.PutUint32(raw[4+4*i:], math.Float32bits(x))
	}
	ty := obstacleType{Kind: "building", exact: needsFootprint("abandoned_ropeway_rope"), Min: [3]float64{-50, -10, -50}, Max: [3]float64{50, 10, 50}}
	if ix := newObstacleIndex([]obstacleType{ty}, raw[:]); ix != nil {
		t.Fatal("missing mesh created a box")
	}
	ty.mesh = []float32{0, 0, 0, 0, 4, 0, 0, 0, 4}
	terrain := wtrTerrain{water: 20, obstacles: newObstacleIndex([]obstacleType{ty}, raw[:])}
	if terrain.shellObstacle([3]float64{32, 1, 1}) {
		t.Fatal("invisible proxy")
	}
	if f, ok := terrain.surfaceHit([3]float64{29, 1, 1}, [3]float64{35, 1, 1}); !ok || f != .5 {
		t.Fatalf("crossing at cell boundary %v %v", f, ok)
	}
	if _, ok := terrain.surfaceHit([3]float64{29, 3, 3}, [3]float64{35, 3, 3}); ok {
		t.Fatal("outside triangle")
	}
}
func TestShellCache(t *testing.T) {
	p := filepath.Join(t.TempDir(), "model.bin")
	name := "coastal_island_a"
	b := append([]byte("TTC1"), byte(len(name)), 0, 0, 0, 9, 0, 0, 0)
	b = append(b, []byte(name)...)
	b = append(b, make([]byte, 36)...)
	for _, size := range []int{0, 6, len(b) - 1, len(b)} {
		if err := os.WriteFile(p, b[:size], 0600); err != nil {
			t.Fatal(err)
		}
		if (len(shellMeshes(p)[name]) == 9) != (size == len(b)) {
			t.Fatal(size)
		}
	}
}
