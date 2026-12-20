# Ground battles (v0.10.0)

Ground Realistic Battles are decoded and shown alongside the air ones. Checked on
three Ground RB matches (Sinai, Eastern Europe, Soviet suburbs, replay version
101404); they are reference matches in `golden/`.

## What the replay records for a ground vehicle (about 24 times a second)
| Data | Where (`decoder/wrpl/packet/parser/movement/ground.go`) | How it was checked |
|---|---|---|
| Position | vehicle body record | sits on the 2 m terrain (median 0.005 m) |
| Hull heading | first 16-bit angle: `raw × 360/65536 + 90°` | matches direction of travel on 99% of moving samples |
| Hull pitch, roll | second and third 16-bit angles (roll sign flipped) | follow the terrain slope under the tank (correlation 0.85 / 0.87) |
| Gun bearing and elevation | 4-float block after the body: bearing = `90° − q0`, elevation = `-q1` | at 145 of 146 checked kill shots the gun points within 3° of the tracked victim |
| Every firing, per weapon | per-weapon block: time fired, time ready again, rounds left per ammo type | main-gun reloads 5.3–7.5 s, machine guns ~0.05 s; weapon index = entry in the vehicle's `commonWeapons` list |

Not recorded: shell flight, where a shell hit, penetration. Kills name the
killer, the victim and the shell (`120mm_m829a3`).

A changed firing timestamp is counted only when a round was consumed if
consecutive ammunition counters are available and comparable. Both timestamps
can advance during reload without a shot. With missing or changed counter
layouts the timestamp remains a fallback and the ammunition slot is unknown.

When multiple shots could explain a gun kill, the decoder compares elapsed
time with estimated direct flight time (quadratic drag at mean altitude plus
one 24 Hz update of reporting delay). A shot that could not reach the victim
even without drag is excluded, allowing 10 m for target size. This is an
estimate, especially for delayed kills. Without positions or shell speed,
and for missile launchers, the latest compatible shot remains the fallback.
When the same shooter and weapon have both tracked and unidentified victims
at the same millisecond, only the tracked reports assign shots. Both reports
remain in the event list. An arc crossing a vehicle cannot establish the
identity of an unidentified kill victim.

## Kills and deaths
Kill reports carry the victim's and killer's ground ID. The decoder used to look
them up only through the game-object manager, which keeps just the newest copy of
an object, so ground victims were lost. It now falls back to the ground ID
(`kill_attribution.go`). Decoded player deaths equal the results table exactly in
all three matches (63/63, 77/77, 51/51). The same fix names ground targets of
bombs and air-to-ground missiles in air battles, and the SAM sites that shoot
aircraft down.

## Weapons and shells (`assets/catalog/ground.json`)
`wtassets catalog` reads every vehicle's weapon list from the game install, in
the order the replay numbers it, with each shell's speed, mass, drag coefficient,
calibre and **ballistic calibre** (the dart's 25 mm, not the 120 mm bore, for
APFSDS; also APCR). Classes:
- **mg**: 14.7 mm and smaller (machine guns);
- **cannon**: larger (main guns, autocannon, grenade launchers). A gun that can
  also fire a gun-launched missile stays a cannon;
- **atgm**: launchers whose rounds are all missiles; **smoke**: smoke dischargers.

**Which shell was fired.** The record says which ammo slot's count dropped. Slots
follow the player's own loadout order, so the slot is mapped to a shell from that
player's kills (the kill names the shell), and the mapping holds for the same
player's later spawns in the same vehicle (no conflicts in 3 matches). Without a
kill, slot 0 is guessed as the fastest dart/AP round (right for about half,
within 100 m/s muzzle velocity for about 80%), labelled "guessed".

## Shell arcs (`decoder/cmd/wtdecode/wtr_ground.go`)
From the gun (2 m above the vehicle's position) along the recorded bearing and
elevation, at the shell's muzzle velocity; gravity and drag
(`0.5 ρ Cx A v² / m`, A from the ballistic calibre, ISA air density), 5 ms steps,
a point every 40 ms. The arc ends on the 2 m terrain, within 3.5 m of a vehicle
(10 m of an aircraft), or at the shell's maximum range or 8 s (3 s for machine guns).

Recorded gun elevation agrees with the line to the target to about ±0.3° (where
on the target the shell struck, gun height). At 1 km that is ±5 m, so for shots
that are known to have killed, the elevation is adjusted (at most 1.5°, stored as
`elevAdjDeg`) to put the arc on the victim. Across Sinai, Eastern Europe and
Soviet Suburbs, 125 of 136 measured kill-shot arcs pass within 5 m. Vehicle
checks run every 10 ms and cover both 5 ms steps since the previous check.
Other shots are drawn with the recorded elevation. Buildings and trees are not in the terrain, so
an arc can pass through a house.

## Terrain (`docs/terrain-notes.md`)
Tank maps carry a 2 m heightmap of the 4 km battle area. `wtassets terrain` now
keeps it (terrain schema 2, `detail.u16`). The viewer draws it as its own mesh
with a 250 m grid; the whole map uses the battle area's height scale for colour.

## Buildings, walls, rocks and trees (v0.10.1)
Hand-placed map objects come from the level file and the game's object
descriptions (format and checks: `docs/terrain-notes.md`, schema 3). The viewer
draws them as simple shapes (boxes, rock blobs, tree cones; Display tab, Map).
Shell arcs stop inside buildings and rocks (`end: object`), using the inner 80%
of each box, not within the first 15 m of flight (a tank behind cover starts
inside the box) and never for shots known to have killed. Walls, fences and
trees do not stop shells. Forests generated from density maps are not included
yet, and buildings destroyed during the match still show.

## Viewer
- Tanks: hull (heading, pitch, roll) and a turret that turns to the recorded gun
  bearing; label with player and vehicle; ground track. Dead vehicles: a cross
  (with "Destroyed aircraft and vehicles" on).
- Shells: cannon arcs in the team colour (kill shots brighter, red flash on the
  hit), machine-gun rounds thinner and amber; a dot on each round in flight.
  Display tab, **Ground battles**: cannon arcs, machine-gun rounds, how long
  landed shells stay, gun lines.
- Selected tab for a vehicle: speed, hull heading and tilt, gun bearing
  (relative to the hull) and elevation, per weapon: shots, last shell, reload
  countdown or rate of fire, rounds left of that shell; last cannon shot result.
- Events tab: kills include ground vehicles, with the range.
- Ground maps open on the battle area from about 3 km; the camera can go down to
  a few metres above the ground.

## Ground RB result and battle ratings

For tank missions with difficulty 117 and player vehicles, WTR adds three
optional fields. Older files can omit all three.

- `manifest.json` stores `match.groundInfo`. A complete server replay with
  both teams present can identify a likely winner from unique player slots
  receiving `hidden_win_streak`. Full coverage on one side alone gives high
  confidence. A strict majority on one side alone gives provisional confidence.
  Mixed evidence, unknown recipients, duplicate roster slots or insufficient
  evidence leave `winningTeam` absent. The award is an inference. Keep the
  confidence, team sizes and recipient counts with any downstream result.
- `players.json` stores `groundInfo` with the inferred outcome, highest
  lineup BR including aircraft, and effective BR after applying the highest
  known lineup in a same-team premade squad. Automatic squads stay independent.
  `stepsBelowObservedMax` uses integer economic rank steps. The observed
  minimum and maximum describe rated players only. Missing lineups remain
  unrated. The exact matchmaking ceiling is unknown.
- `units.json` stores `groundRating` for each player ground spawn. The
  player's matching craft rank takes precedence. A missing rank may use
  `economicRankHistorical` from the game catalogue with source
  `catalogueEstimate`. Balance changes can make this differ from the BR
  on match day. Unknown ranks omit both rank and BR. The class comes from
  tank model data. Rank zero is BR 1.0 and each step adds one third before
  rounding to one decimal.

The game data update includes the char archive for the ratings catalogue.
The decoder uses the embedded snapshot when the local catalogue is absent
or unreadable.

## Ground RB SQLite index

The Windows viewer builds `ground.sqlite` in the chosen sessions folder. It
scans on startup, after successful imports and every 30 seconds for changed
files. The command below indexes an existing library once without starting
the viewer. Use a separate library with only the five study matches for
regression testing. Retire the incomplete Grand Canyon replay from tests.

```powershell
.\bin\wtviewer.exe -sessions "C:\path\to\sessions" -index-ground
```

Only complete server Ground RB sessions are eligible. The session ID comes
from the manifest, so renaming a file does not add a match. Changed inputs
replace a match in one transaction. Failed imports retain the previous rows
and are retried. Check `%LOCALAPPDATA%\WTReplayViewer\viewer.log` for errors.
Older sessions can contribute tracks while results and BRs stay unknown.
Reconvert with the Phase 1 decoder for full coverage. Enriched conversions
take precedence, then newer conversion timestamps.

The database keeps history even when the WTR is moved or removed. It contains
player names and account IDs. Keep it local and back it up with the library.
To rebuild from just the current WTR files, close the viewer, move the entire
database to a backup location and reopen. Windows 10/11 supplies SQLite.
Other platforms can still run the viewer without automatic indexing.

See [the schema](../viewer/server/analytics.sql) for keys and indexes.

- `matches` includes the replay format, decoder version and inferred winner.
  Use high-confidence outcomes for win-rate studies.
- `players` has one row per player per match, including scoreboard capture
  totals. Use session ID and slot for joins within a match.
- `spawns` numbers each player's ground lives starting at one. Duration is
  the recorded end minus start. A surviving player can have a short track.
- `positions` retains original samples for one second on either side of kill
  events and linked firing times for participating ground units. Elsewhere
  it keeps starts, stops, turns, movement of 0.75 m or more and time-based
  samples at 250 ms while moving or 1 s while stationary, subject to available
  tracks. Times are replay milliseconds. X is east, Y is altitude and Z is north.
- `firing_positions` links to engagements by session and event number. It stores
  both vehicles at firing time when track coverage permits, body orientation,
  gun angles, range and a simulated hit-time estimate where available. Estimates
  remain separate from the recorded death location. Version 2 of the index
  adds this table and refreshes available files. Missing original files keep
  their previous samples and use kill-time fallback coordinates.
- `engagements` records kill events including aircraft, team kills and missing
  participants. Distance is 3D separation at kill time using nearby track
  samples. It can differ from firing range. Unavailable distances are NULL.
- `objectives` records RB briefing markers or capture geometry from the WTR
  map. Briefing points do not establish the zone radius. Individual capture
  timestamps and point ownership are not inferred from proximity.

## Ground maps

Open a Ground RB replay and choose **Ground maps**. The replay pauses.
Select one team or both, and either the current match or all indexed matches
with the same level and mission file. Team numbers are replay team IDs.
Scroll to zoom, drag to pan, use Fit to reset, and press Escape to return.

Choose 1, 2.5, 5, 10, 25, 50, 100 or 200 m cells. The map uses 0.5 m bins from
the indexed coordinates, then combines bins for larger areas. Zoom up to 48×
for close inspection. After a zoom or pan the viewer redraws terrain from the
available height and object data. The source resolution is unchanged.

**Player density** defaults to 10 m squares across ground lives. A 1 m cell
does not establish the absolute accuracy of the original vehicle positions.
It assigns the interval between samples to the earlier position and ignores
gaps over two seconds. The scale uses the square root of the selected time
relative to the largest cell. This keeps low-traffic paths visible. Compare
the numeric values when changing filters because the legend rescales.

**Opening routes** starts each player's clock at their first ground sample.
Choose 30, 60 or 120 seconds. The endpoint is the last observed sample in the
window. Tracks split at gaps over two seconds. A short route can mean the
vehicle was destroyed early. The map does not establish whether a route is
effective. The objective overlay uses the selected match's markers.

**Kill heatmap**, **Death heatmap** and **Positional K/D** use 25 m
squares by default. Use larger cells when individual events are too sparse.
The kill layer and K/D use firing positions where available. Deaths use
the victim's kill-time position. Friendly kills are excluded from kill counts.
Ground deaths include losses to aircraft and unknown attackers.

**All events** includes the kill-time fallback for shots without reliable links.
**Matched shots** requires a unique decoder-tagged shot with the same shooter,
victim and ammunition within six seconds before the kill. The shooter track
must bracket the firing time within 200 ms or have a sample at that instant.
**Arc aligned** additionally requires a tracked ground target, a simulated
vehicle intersection within 5 m and a simulated end within 500 ms of the kill.
Filters restrict both sides of the event. A simulated match is supporting
evidence only, especially because the decoder adjusts elevation using the target.

For cover diagnostics run `viewer/web/tests/ground_cover.py` with an isolated
study library, terrain directory and destination CSV. It requires NumPy. The
script checks reconstructed arcs against the detail height grid and oriented
static object boxes at 0.5 m intervals, excluding 5 m at either end. Evaluate
aligned paths separately. Boxes can include open space, walls can be penetrated,
and a destroyed object may still exist in the terrain data. These flags should
not be used to reject a shot or guarantee cover.

Choose **Ground vs ground only** to restrict both sides to opposing players
in ground vehicles. The team filter applies to the vehicle in each location.
One player can earn several kills in one square and die in a different square.
K/D describes local counts, not individual performance or survival probability.

The paired numbers show kills/deaths. Hover for the ratio. Blue indicates
kills without a recorded death and red means deaths without a kill. K/D
cells with fewer than three combined events are faded. The low sample filter
removes those cells and updates the displayed totals. A larger sample from
several matches is needed to evaluate whether a position is consistently useful.

The Windows browser test in `viewer/web/tests/ground_maps.py` expects the
viewer executable, an isolated folder with the five Ground RB study files,
the assets directory and an output directory. It needs Playwright and Edge.

## Not done yet
- A ground debrief (deaths: who, from where, angle, could you see them; hit rate;
  positions vs capture zones; heatmaps).
- Capture ownership over time and damage reports per hit.
- Anti-aircraft gun firings in air battles are not exported (air output unchanged).
