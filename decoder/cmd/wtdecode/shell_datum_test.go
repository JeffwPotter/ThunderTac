package main

import "testing"

func TestGroundShellWaterDatum(t *testing.T) {
	for _, water := range []float64{20, 0, -100} {
		terrain := &wtrTerrain{water: water, n: 2, cell: 1, h: make([]uint16, 4), hMin: water + 3, hMax: water + 3}
		if got := terrain.shellSurface(0, 0); got != 3 {
			t.Fatalf("coarse grid water %v: %v", water, got)
		}
		terrain.dn, terrain.dm, terrain.dcell, terrain.dh = 2, 2, 1, make([]uint16, 4)
		terrain.dhMin, terrain.dhMax = water+4, water+4
		if got := terrain.shellSurface(0, 0); got != 4 {
			t.Fatalf("detail grid water %v: %v", water, got)
		}
		terrain.obstacles = &obstacleIndex{cell: 32, cells: map[[2]int][]int32{{0, 0}: {0}}, obs: []obstacle{{pos: [3]float64{0, water + 5, 0}, inv: [9]float64{1, 0, 0, 0, 1, 0, 0, 0, 1}, min: [3]float64{-1, -1, -1}, max: [3]float64{1, 1, 1}}}}
		if !terrain.shellObstacle([3]float64{0, 5, 0}) || terrain.shellObstacle([3]float64{0, 10, 0}) {
			t.Fatalf("obstacle water %v", water)
		}
	}
}
