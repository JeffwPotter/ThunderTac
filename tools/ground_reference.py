"""Record the local player's map position, or compare it to a synchronized WTR life."""

import argparse
import csv
import json
import time
import urllib.request
import zipfile
from pathlib import Path
import numpy as np


def record(file, seconds):
    # No proxy, no upload. Keep only the Player icon and map extents.
    client = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def read(endpoint):
        with client.open(
            "http://127.0.0.1:8111/" + endpoint + ".json", timeout=1
        ) as response:
            return json.load(response)

    info = read("map_info")
    with file.open("x", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(["elapsed_ms", "u", "v", "min_x", "min_y", "max_x", "max_y"])
        begin = time.monotonic()
        while time.monotonic() - begin < seconds:
            start = time.monotonic()
            objects = read("map_obj")
            elapsed = round(((start + time.monotonic()) / 2 - begin) * 1000)
            player = [
                p
                for p in objects
                if p.get("icon") == "Player" and "x" in p and "y" in p
            ]
            if len(player) == 1:
                writer.writerow(
                    [
                        elapsed,
                        player[0]["x"],
                        player[0]["y"],
                        *info["map_min"][:2],
                        *info["map_max"][:2],
                    ]
                )
                stream.flush()
            time.sleep(0.1)


def residuals(samples, track, offset):
    # Use independently specified clock alignment. No fitted translation or scale.
    t, u, v, x0, y0, x1, y1 = samples.T
    t = t + offset
    x = x0 + u * (x1 - x0)
    z = y0 + v * (y1 - y0)
    times = track[:, 0]
    i = np.searchsorted(times, t).clip(1, len(times) - 1)
    ok = (
        (times[i - 1] <= t)
        & (times[i] >= t)
        & ((times[i] - times[i - 1] <= 100) | (times[i] == t) | (times[i - 1] == t))
    )
    ok &= (u >= 0) & (u <= 1) & (v >= 0) & (v <= 1) & (x0 != x1) & (y0 != y1)
    return np.hypot(
        x - np.interp(t, times, track[:, 1]), z - np.interp(t, times, track[:, 2])
    )[ok]


def compare(file, wtr, unit, offset):
    samples = np.loadtxt(file, delimiter=",", skiprows=1, ndmin=2)
    with zipfile.ZipFile(wtr) as archive:
        life = json.loads(archive.read("units.json"))[unit]
        if life["kind"] != "ground" or life["samples"] < 2:
            raise ValueError("Choose a tracked ground vehicle")
        raw = archive.read("tracks.bin")
        columns = {
            c["name"]: np.frombuffer(
                raw, "<u4" if c["name"] == "t" else "<f4", c["count"], c["offset"]
            )
            for c in life["columns"]
            if c["name"] in ("x", "z", "t")
        }
        track = np.column_stack([columns[k] for k in ("t", "x", "z")])
    errors = residuals(samples, track, offset)
    if not len(errors):
        raise ValueError("No synchronized ground samples")
    print(
        len(errors),
        "comparisons. Horizontal median, P95 and max (m)",
        np.percentile(errors, [50, 95, 100]),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(required=True, dest="mode")
    capture = commands.add_parser("record")
    capture.add_argument("file", type=Path)
    capture.add_argument("--seconds", type=int, default=120)
    check = commands.add_parser("compare")
    check.add_argument("file", type=Path)
    check.add_argument("wtr", type=Path)
    check.add_argument("unit", type=int)
    check.add_argument(
        "offset", type=float, help="replay time at start of capture in ms"
    )
    args = parser.parse_args()
    if args.mode == "record":
        record(args.file, args.seconds)
    else:
        compare(args.file, args.wtr, args.unit, args.offset)
