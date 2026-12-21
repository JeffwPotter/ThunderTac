package main

import (
	"encoding/binary"
	"math"
	"os"
	"strings"
)

// Mirror viewer/web/src/data.ts. Missing irregular surfaces must never
// turn into a solid box spanning open sky, courtyards or water.
func needsFootprint(name string) bool {
	if name == "abandoned_ropeway_rope" {
		return true
	}
	for _, prefix := range []string{"coastal_island_", "greek_acropolis_", "greek_parthenon_", "ancient_amphitheater_epidaurus_", "ancient_palestra_", "ancient_delphic_"} {
		if strings.HasPrefix(name, prefix) {
			return true
		}
	}
	return false
}

// Read the local TTC1 cache produced by tools/ground_geometry.py.
// Keep only the small subset of models that require explicit surfaces.
func shellMeshes(path string) map[string][]float32 {
	b, err := os.ReadFile(path)
	if err != nil || len(b) < 4 || string(b[:4]) != "TTC1" {
		return nil
	}
	b = b[4:]
	out := map[string][]float32{}
	for len(b) > 0 {
		if len(b) < 8 {
			return nil
		}
		n, size := int(binary.LittleEndian.Uint32(b)), int(binary.LittleEndian.Uint32(b[4:]))
		b = b[8:]
		padded := (n + 3) &^ 3
		if n <= 0 || n > 4096 || padded > len(b) || size <= 0 || size%9 != 0 || size > (len(b)-padded)/4 {
			return nil
		}
		name := string(b[:n])
		b = b[padded:]
		if needsFootprint(name) {
			v := make([]float32, size)
			for i := range v {
				v[i] = math.Float32frombits(binary.LittleEndian.Uint32(b[i*4:]))
				if !(math.Abs(float64(v[i])) < 1e6) {
					return nil
				}
			}
			out[name] = v
		}
		b = b[size*4:]
	}
	return out
}

type shellTriangle struct{ origin, edge1, edge2 [3]float64 }

func (ix *obstacleIndex) addSurface(mesh []float32, f func(int) float64) {
	if len(mesh) == 0 {
		return
	}
	if ix.surfaces == nil {
		ix.surfaces = map[[2]int][]*shellTriangle{}
	}
	world := func(i int) (v [3]float64) {
		for k := range v {
			v[k] = f(k) + float64(mesh[i])*f(3+k) + float64(mesh[i+1])*f(6+k) + float64(mesh[i+2])*f(9+k)
		}
		return
	}
	span := func(a, b, c float64) (int, int) {
		return int(math.Floor(min(a, b, c) / ix.cell)), int(math.Floor(max(a, b, c) / ix.cell))
	}
	for i := 0; i < len(mesh); i += 9 {
		a, b, c := world(i), world(i+3), world(i+6)
		tri := &shellTriangle{a, shellSub(b, a), shellSub(c, a)}
		x0, x1 := span(a[0], b[0], c[0])
		z0, z1 := span(a[2], b[2], c[2])
		if x1-x0 > 256 || z1-z0 > 256 {
			continue
		}
		for x := x0; x <= x1; x++ {
			for z := z0; z <= z1; z++ {
				key := [2]int{x, z}
				ix.surfaces[key] = append(ix.surfaces[key], tri)
			}
		}
	}
}
func shellSub(a, b [3]float64) [3]float64 { return [3]float64{a[0] - b[0], a[1] - b[1], a[2] - b[2]} }
func shellCross(a, b [3]float64) [3]float64 {
	return [3]float64{a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]}
}

// Two-sided segment/triangle test. Visit every cell touched by the step
// so that a fast round cannot jump over a thin wall between samples.
func (t *wtrTerrain) surfaceHit(a, b [3]float64) (float64, bool) {
	ix := t.obstacles
	if ix == nil || len(ix.surfaces) == 0 {
		return 0, false
	}
	a[1] += t.water
	b[1] += t.water
	dir := shellSub(b, a)
	cell := func(v float64) int { return int(math.Floor(v / ix.cell)) }
	best := 2.0
	for x := cell(min(a[0], b[0])); x <= cell(max(a[0], b[0])); x++ {
		for z := cell(min(a[2], b[2])); z <= cell(max(a[2], b[2])); z++ {
			for _, tri := range ix.surfaces[[2]int{x, z}] {
				h := shellCross(dir, tri.edge2)
				det := flightDot(tri.edge1, h)
				if math.Abs(det) < 1e-10 {
					continue
				}
				s := shellSub(a, tri.origin)
				u := flightDot(s, h) / det
				if u < 0 || u > 1 {
					continue
				}
				q := shellCross(s, tri.edge1)
				v := flightDot(dir, q) / det
				if v < 0 || u+v > 1 {
					continue
				}
				at := flightDot(tri.edge2, q) / det
				if at >= 0 && at <= 1 && at < best {
					best = at
				}
			}
		}
	}
	return best, best <= 1
}
