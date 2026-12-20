# Ground RB cover checks

Open Ground maps, select This match and choose Cover checks. A dot marks the firing position. Hover a line for the shot time, team, obstacle type and first sensitivity distance. The team selector filters shooters. Blue marks show samples near elevated deck geometry for either team.

Shell path uses the reconstructed trajectory. Sightline at firing connects the modeled muzzle to a reference point 1.2 m above the target position at firing time. These checks cannot establish penetration or visibility through destructible scenery. Paths are drawn as top-down endpoint connections. The analysis retains every trajectory bend, excludes 5 m at either end, tests collision segments continuously, and samples terrain at intervals up to 0.5 m. The terrain threshold is 0.5 m below the surface. Trees are excluded.

Horizontal sensitivity checks shift the whole path by 0.5 m and 1 m in the four cardinal directions. Stable means that these trials agree on whether an intersection occurs. It does not guarantee that the position is safe. Missing resources can cause an unknown result. Reports are limited to aligned ground kills and hidden for mission totals or when the match fingerprint changes.

The viewer converts raw terrain elevations and object origins to replay altitude by subtracting the signed map water level once for Ground RB. Analysis performs the inverse conversion on a copy of the path. Vehicle tracks stay unchanged. Elevated markers require a sample more than 0.75 m above terrain and a deck collision within 0.4 m vertically. Other elevated points remain unresolved. A bridge component may include railings or supports. The map projects collision triangles at close zoom, and the 3D viewer uses simplified shapes when a model is unavailable or exceeds the rendering budget. The collision tests do not use this rendering budget.

## Local preparation

Use the current wtassets terrain export with bridge components and a viewer built from this branch. Use matching game data for both steps. From the repository root, set the PowerShell variables below for your local installation. Run the last two commands again when adding or reconverting matches. The optional geometry builder uses Python 3.14 and NumPy. The normal indexer can run without it.

```powershell
$game = 'G:\SteamLibrary\steamapps\common\War Thunder'
$library = "$env:LOCALAPPDATA\WTReplayViewer\sessions"
$terrain = 'assets\terrain'
& .\bin\wtassets.exe terrain -game $game -out $terrain -match avg_
& .\bin\wtviewer.exe -sessions $library -index-ground
python -B tools/ground_geometry.py $library $game $terrain
```

Use --only followed by padded 16-digit session IDs to limit the last command. This generates local .collision.bin model caches beside the terrain files and .geometry.json files beside recordings. Rebuild both when replacing terrain or game resources. Keep local game assets and replay reports out of releases.

## Independent ground reference

The optional tools/ground_reference.py command records only the local Player map icon and map bounds from localhost port 8111. During a ground match, record a trial with timed stationary stops at known landmarks. Use a new CSV for each trial. Independently establish the replay timestamp at recording start, and verify the map axes against landmarks. The comparison assumes the normalized vertical axis runs from map_min[1] to map_max[1] in world Z. Check this convention for the game version before interpreting any results.

```text
python tools/ground_reference.py record stops.csv --seconds 120
python tools/ground_reference.py compare stops.csv match.wtr UNIT_INDEX START_REPLAY_MS
python -B tools/test_ground_geometry.py
```

UNIT_INDEX is the zero-based ground life in units.json. START_REPLAY_MS refers to the first instant of recording. The comparison rejects interpolations across gaps over 100 ms and applies no fitted spatial shift. New live captures are needed to verify the endpoint, axes and timing against the running game. Existing client recordings share a decoder with server recordings.
