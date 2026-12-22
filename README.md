# ThunderTac v0.12.0-preview

ThunderTac is a Windows replay viewer for War Thunder Air RB and Ground RB. Replay a battle in 3D or on a 2D map, review individual engagements in **Debrief**, or compare matches in **Library**. Playback and analysis run locally. Importing a server replay requires an internet connection.

## Start on Windows 10 or 11

1. Extract the complete Windows build to a writable folder. Keep `bin`, `assets` and `tools` together. If you cloned the source repository, follow [Build from source](#build-from-source) first.
2. Double-click **Open ThunderTac.bat**.
3. Select a saved match, choose **Import latest**, or open **+ Add match** to browse recent battles. Click **Ground RB** or **Air RB** next to the match list to switch modes. The viewer remembers your last selection in each mode until you close it. An imported battle shows **Open**.
4. Select a player. Enter your in-game name in **Me** and optionally add comma-separated names in **Wingmen**.

For a shorter walkthrough, open [Start here.txt](Start%20here.txt). See the [viewer guide](viewer/README.md) for playback controls.

**Other** appears when the library contains client, incomplete or non-RB recordings. These stay available for playback outside the Air RB and Ground RB lists. Ground map counts come from the analytics index, including retained history.

## Import a battle

| What you have | How to import it |
| --- | --- |
| A recent local recording | Choose **+ Add match** and select **Import** beside the map and start time. ThunderTac reads the local recording's session ID to fetch the full server replay. |
| A [War Thunder replay](https://warthunder.com/en/tournament/replay/) link or session ID | Paste it into **+ Add match**. The viewer accepts a replay link, the numeric replay page ID or a 16-character hexadecimal session ID. |
| A complete server replay ZIP or folder of `.wrpl` pieces | Drag it onto `tools\convert.bat`. The importer verifies the session ID and refuses to overwrite an existing match. Use `Reconvert My Matches.bat` for a backed-up replacement. |

Discovery checks standard game and Steam folders. For a custom location, set `WTRV_REPLAYS` to the game's Replays folder or launch `bin\wtviewer.exe -replays "D:\Games\War Thunder\Replays"`. Unfinished and unsupported recordings may be skipped. Newly finished matches can take time to appear on the server, and older matches may expire.

## Air RB

Use **Debrief** to review launches, defense, deaths and engagements. The 3D notch overlay helps interpret defensive headings during playback. Treat inferred missile targets and reconstructed paths as estimates. See [analysis methods](docs/analysis.md).

For optional flight telemetry, enable **Record my flight data while I play** and leave the viewer open during the match. See [live telemetry](docs/live-telemetry.md) for setup and limitations.

## Ground RB

ThunderTac automatically indexes supported, complete Ground RB server matches in a local SQLite database. Open **Ground maps** and use the top dropdown to switch maps and layouts without changing the replay playing behind the window. Choose **This match** or **All matches on this layout**. When you switch layouts, the single-match option opens the latest match on that layout. Combined maps group players by physical spawn side because team numbers can switch between matches.

**Opening routes** shows the first 30, 60 or 120 seconds of each first ground spawn. White lines highlight BPA_Jon. Filter to everyone, BPA_Jon or the other players.

**Opening effectiveness** places each player at the chosen checkpoint and colors the cell by average subsequent kills against opposing ground players on that same life. The number in a cell counts starts. White borders mark cells that include BPA_Jon. Cells with fewer than three starts appear faded. Hover for sample counts and wins among matches with a high-confidence result. Players without a position at the checkpoint are excluded. A strong player can raise a cell's average, so compare the other players before drawing conclusions about a spot.

Use the cell size controls for a closer look at density, kills, deaths and positional K/D. Scroll to zoom and drag to pan.

**Cover checks** works on one match at a time. Choose **Shell path** for the reconstructed trajectory or **Sightline at firing** for the straight line to the target's estimated position at that instant. Hover over a line for the time and obstruction details.

| Indicator | Meaning |
| --- | --- |
| Green | No intersection detected with the modeled terrain or objects |
| Red | The path intersects modeled geometry. The shot may still penetrate or destroy cover. |
| Dashed yellow | A horizontal shift of 0.5 or 1 metre changed the classification |
| Dashed gray | Incomplete geometry or unresolved sensitivity |
| Blue | Elevated samples near modeled deck geometry |

The regular index builds automatically. Detailed cover checks require separate local preparation with Python 3.14, NumPy and installed game resources. Follow the [geometry guide](docs/ground-geometry.md) after adding or reconverting matches. See [Ground RB decoding](docs/ground.md) for replay limitations.

## Files, updates and recovery

Open `tools\open-matches-folder.bat` to find the default library at `%LOCALAPPDATA%\WTReplayViewer\sessions`. Close the viewer before backing up this folder.

| Local file or folder | Purpose |
| --- | --- |
| `*.wtr` | Converted matches for playback |
| `_downloads\<session ID>\` | Original replay pieces for reconversion |
| `ground.sqlite` | Ground RB analytics index |
| `*.geometry.json` | Per-match cover checks |
| `assets\terrain` and `assets\catalog` in the program folder | Map elevations, objects, collision caches and game data |

Keep original replay ZIPs and downloaded pieces. A converted match alone cannot recreate the source replay. The viewer can also import previously unseen matches from a legacy `sessions` folder beside the program.

- **Rebuild one match.** Close the viewer and drag the complete replay ZIP or piece folder onto `Reconvert My Matches.bat`. It backs up the previous conversion before replacement. Double-clicking the script processes a fixed reference set, not the full library.
- **Refresh game data.** Run `tools\update-game-data.bat` after a game update. For terrain alone, use `tools\update-terrain.bat`. Reconvert affected matches and regenerate geometry reports as needed. See [patch day](docs/patch-day.md) and [terrain notes](docs/terrain-notes.md).
- **Troubleshoot.** Hover over replay warnings for decoder checks. Read `%LOCALAPPDATA%\WTReplayViewer\viewer.log` or run `bin\wtviewer-console.exe`. Use `bin\wtviewer.exe -browser` to open the viewer in a browser.

## Build from source

Use Go 1.24 or newer and esbuild on your PATH. From the repository root in PowerShell, build the decoder and game asset tools.

```powershell
New-Item -ItemType Directory -Force bin | Out-Null
Set-Location decoder
go build -mod=vendor -o ..\bin\wtdecode.exe .\cmd\wtdecode
go build -mod=vendor -o ..\bin\wtassets.exe .\cmd\wtassets
Set-Location ..
```

Run `sh viewer/build.sh` from the repository root in a shell such as Git Bash. On Windows, run `tools\update-game-data.bat` to generate local game assets before opening the viewer. Keep replay archives, generated geometry, databases and local game assets out of Git.

For command-line imports, use `tools\fetch.bat <session ID>`. The decoder accepts `-in` for a source ZIP or piece folder, `-wtr` for the output path, `-check-report` for a JSON report and `-strict` to reject failed checks or an unverified replay version. See the [WTR format](docs/wtr-format.md) and [decoder tables](docs/decoder-tables.md).

## Licence

`decoder/` started as a one-time copy of community code and is AGPL-3.0
(see `decoder/LICENSE` and `decoder/SNAPSHOT.md`). That is fine for private use.
If this tool is ever shared, the decoder must be published under the AGPL or rewritten.
`decoder/oodle/` is translated from `ooz` (GPL-3.0), which is compatible with that.
