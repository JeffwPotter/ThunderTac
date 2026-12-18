package packetmovement

import "testing"

func TestGroundWeaponReloadUpdates(t *testing.T) {
	p := PositionRetainerParser{GroundShots: map[uint64][]GroundShot{}, weaponLast: map[groundWeaponKey]weaponState{}}
	record := func(at float32, rounds uint16) {
		p.observeWeapon(1, 0, at, at+6.67, []uint16{rounds}, 0)
	}
	record(0, 17)
	record(117, 16)
	for i := 1; i <= 200; i++ {
		record(117+float32(i)/24, 16)
	}
	record(126, 17) // replenishment
	record(127, 16)
	record(127, 16)
	a := p.GroundShots[1]
	if len(a) != 2 || a[0].FiredAtS != 117 || a[1].FiredAtS != 127 {
		t.Fatalf("unexpected records: %v", a)
	}
}

func TestGroundRapidFireAndUnknownCounters(t *testing.T) {
	p := PositionRetainerParser{GroundShots: map[uint64][]GroundShot{}, weaponLast: map[groundWeaponKey]weaponState{}}
	p.observeWeapon(1, 0, 0, 0, []uint16{10}, 0)
	p.observeWeapon(1, 0, 1, 1.05, []uint16{9}, 0)
	p.observeWeapon(1, 0, 1.05, 1.1, []uint16{8}, 0)
	p.observeWeapon(1, 1, 1, 2, nil, 0)
	p.observeWeapon(1, 1, 2, 3, nil, 0)
	p.observeWeapon(1, 1, 3, 4, []uint16{10, 20}, 0)
	a := p.GroundShots[1]
	if len(a) != 5 || a[1].AmmoLeft != 8 || a[4].AmmoSlot != -1 {
		t.Fatalf("unexpected records: %v", a)
	}
}
