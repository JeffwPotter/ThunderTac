package packetfm

import (
	"testing"

	"github.com/maxsupermanhd/wrpl-inspector/v3/wrpl/danet"
	"github.com/maxsupermanhd/wrpl-inspector/v3/wrpl/packet"
)

func TestFlightModelEngineExtension(t *testing.T) {
	for _, tc := range []struct {
		ver int32
		ext []int
	}{
		{101404, nil}, {101421, nil}, {101431, []int{0, 1}}, {101431, []int{1, 1, 0x803f, 16}},
	} {
		// First aircraft through the aligned 7-byte block, all optional flags off.
		wire := make([]byte, 33)
		fields := append([]int{}, tc.ext...)
		// One engine, power absent, two recognizable fields, no sensors, countermeasures
		// or targets. Follow the record with the explicit 0x7ff end marker.
		fields = append(fields, 1, 8, 0, 1, 0x45, 8, 0, 1, 0x67, 8, 0x89, 8, 0, 8, 0, 8, 0, 4, 0, 2, 1, 1, 255, 8, 15, 8)
		wire = append(wire, sensorTestBits(fields...)...)
		p := PacketFlightModelParser{ReplayVersion: tc.ver}
		frame, err := p.Parse2(&packet.Packet{PacketPayload: wire})
		if err != nil || len(frame.Entries) != 1 {
			t.Fatalf("%+v: %v, %d entries", tc, err, len(frame.Entries))
		}
		engines := frame.Entries[0].Data.EnginesData
		if len(engines) != 1 || engines[0].Unk0 != 0x45 || engines[0].Unk4 != 0x89 {
			t.Fatalf("%+v: %+v", tc, engines)
		}
	}
	p := PacketFlightModelParser{ReplayVersion: 101431}
	for _, tail := range [][]byte{nil, {0x80, 0xff}} {
		if _, err := p.Parse2(&packet.Packet{PacketPayload: append(make([]byte, 33), tail...)}); err == nil {
			t.Fatal("truncated extension accepted")
		}
	}
}

func TestFlightModelTargetExtension(t *testing.T) {
	fields := []int{2, 4}
	for i := 0; i < 2; i++ {
		// No optional position, compact payload, no optional flags except UID.
		fields = append(fields, i+1, 8, 0, 8, 0, 1, 1, 1, 0, 144, 0, 32, 0, 6, 1, 1, 0x2301ffff, 32, i, 1)
	}
	r := danet.NewBitReader(sensorTestBits(append(fields, 0xab, 8)...))
	targets, err := readTargets(r, true)
	if err != nil || len(targets) != 2 || targets[0].Unk19 != 0xffff0123 || targets[1].Unk19 != 0xffff0123 || targets[1].Unk0 != 2 {
		t.Fatalf("%+v %v", targets, err)
	}
	if next, err := r.ReadByte(); err != nil || next != 0xab {
		t.Fatalf("field after targets %x, %v", next, err)
	}
}
