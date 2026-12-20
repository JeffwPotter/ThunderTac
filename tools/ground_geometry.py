"""Ground RB static geometry. Run locally with Python 3.14 and NumPy.
Writes local per-model collision caches and per-match summaries. Keep both out of releases.
Wire format references: DagorEngine collResStream.h, bvhIO.cpp and dag_swBLAS_leaf.h.
"""

import argparse, json, sqlite3, zipfile, re, struct, functools
import numpy as np
from compression import zstd
from collections import defaultdict
from pathlib import Path

resources = {}


def index_resources(g):
    for p in (g / "content").rglob("*.grp"):
        with p.open("rb") as f:
            r = f.read(64)
            if len(r) != 64 or r[:4] != b"GRP2":
                continue
            _, sz, _, _, names, n, _, _, entries, k, *_ = struct.unpack("<16I", r)
            if max(names + 4 * n, entries + 12 * k) > 10000000:
                continue
            r += f.read(max(names + 4 * n, entries + 12 * k) - 64)
            if len(r) < entries + 12 * k:
                continue
            for tag, off, idx in struct.iter_unpack(
                "<III", r[entries : entries + 12 * k]
            ):
                if tag != 0xACE50000 or idx >= n:
                    continue
                a = struct.unpack_from("<I", r, names + 4 * idx)[0]
                name = (
                    r[a : r.find(b"\0", a)]
                    .decode(errors="ignore")
                    .lower()
                    .removesuffix("_collision")
                )
                resources[name] = (str(p), off)


def require(condition):
    if not condition:
        raise ValueError("unsupported collision resource")


def rawres(name):
    p, o = resources[name.lower()]
    with open(p, "rb") as f:
        f.seek(o)
        tag, sz = struct.unpack("<II", f.read(8))
        r = f.read(sz & 0x3FFFFFFF)
        require(tag == 0xACE50003 and sz >> 30 in (0, 1) and len(r) == sz & 0x3FFFFFFF)
        return zstd.decompress(r) if sz >> 30 == 1 else r


def decode_mesh(name):
    r = rawres(name)
    n, nt = struct.unpack_from("<II", r, 64)
    require(n == nt and 0 < n < 65536)
    transforms = np.frombuffer(r, "<f4", 12 * n, 108 + 56 * n).reshape(n, 4, 3)
    result = []
    p = 108 + 56 * n + 48 * n
    for i, tm in enumerate(transforms):
        pos = 108 + 8 * n + 48 * i
        count = struct.unpack_from("<I", r, pos + 4)[0]
        box = np.frombuffer(r, "<f4", 6, pos + 20).reshape(2, 3)
        if not count:
            require(r[pos + 19] == 2)
            result.append((tm, box, None))
            continue
        frame = np.frombuffer(r, "<f4", 9, p)
        p += 36
        magic, ver, stride, l, tree, nv = struct.unpack_from("<4sHBBII", r, p)
        require(magic == b"dBLi" and ver == 2 and stride == 8 and 0 < nv <= len(r) // 8)
        flags = struct.unpack_from("<I", r, p + 40)[0]
        p += 44
        v = np.frombuffer(r, "<u8", nv, p)
        p += 8 * nv
        verts = (
            np.stack([(v >> k) & 2097151 for k in (0, 21, 42)], 1) / 32 * frame[3:6]
            + frame[6:]
        )
        error = abs(np.stack([verts.min(0), verts.max(0)]) - box).max()
        require(error < 0.01)
        faces = []
        leaves = 0
        while tree > 0:
            tree -= 16
            cc = r[p]
            p += 1
            if 0 < cc < 253:
                continue
            tree -= 12
            leaves += 1
            a, b1, c, d = struct.unpack_from("<4I", r, p)
            if cc in (253, 254):
                p += 8
                c = d = 0
            else:
                p += 16
            if cc == 255:
                continue
            sx = lambda x: ((x + 4096) & 8191) - 4096
            base = b1 & 0xFFFFFF
            for j, k, m, t in [
                (base, sx(a), sx(a >> 13), sx(((a >> 26) & 31) | ((b1 >> 24) << 5))),
                (base + (c & 65535), sx(c >> 16), sx(d), sx(d >> 13)),
            ]:
                if k != m:
                    faces.append((j, j + k, j + m))
                    if t != m:
                        faces.append((j + k, j + m, j + t))
        require(tree == 0)
        if flags & 1:
            p += leaves * 2
        require(len(faces) * 3 == count)
        require(np.min(faces) >= 0 and np.max(faces) < nv)
        result.append((tm, box, verts[faces]))
    return result


@functools.lru_cache(maxsize=192)
def mesh(name):
    try:
        nodes = decode_mesh(name)
        return [
            (tm[3], np.linalg.inv(tm[:3].astype(float)), box, triangles)
            for tm, box, triangles in nodes
        ]
    except (
        OSError,
        KeyError,
        ValueError,
        IndexError,
        struct.error,
        np.linalg.LinAlgError,
        zstd.ZstdError,
    ):
        return None


def intersects(pts, nodes):
    for origin, inverse, box, tris in nodes:
        P = (pts - origin) @ inverse
        V = np.diff(P, axis=0)
        V = np.where(abs(V) < 1e-12, 1e-12, V)
        a = (box[0] - P[:-1]) / V
        b2 = (box[1] - P[:-1]) / V
        mask = np.maximum(0, np.minimum(a, b2).max(1)) <= np.minimum(
            1, np.maximum(a, b2).min(1)
        )
        if not mask.any():
            continue
        if tris is None:
            return True
        A, B, C = tris.transpose(1, 0, 2)
        E = B - A
        F = C - A
        dot = lambda i, j: np.sum(i * j, axis=1)
        for O, D in zip(P[:-1][mask], V[mask]):
            H = np.cross(D, F)
            det = dot(E, H)
            valid = abs(det) > 1e-10
            inv = 1 / np.where(valid, det, 1)
            S = O - A
            Q = np.cross(S, E)
            u = dot(S, H) * inv
            v = dot(Q, D) * inv
            t = dot(Q, F) * inv
            if (valid & (u >= 0) & (v >= 0) & (u + v <= 1) & (t >= 0) & (t <= 1)).any():
                return True
    return False


def build_bins(center,extent):
    # Static objects may cross a tile boundary even if their origins do not.
    bins = defaultdict(list)
    for idx, (lo, hi) in enumerate(
        zip(
            np.floor((center - extent) / 32).astype(int).tolist(),
            np.floor((center + extent) / 32).astype(int).tolist(),
        )
    ):
        for x in range(lo[0], hi[0] + 1):
            for z in range(lo[2], hi[2] + 1):
                bins[x, z].append(idx)
    return bins


def terrain(file):
    with zipfile.ZipFile(file) as z:
        meta = json.loads(z.read("terrain.json"))
        detail = meta["detail"]
        grid = np.frombuffer(z.read("detail.u16"), "<u2").reshape(
            detail["h"], detail["w"]
        )
        heights = (
            detail["hMin"]
            + grid.astype(float) * (detail["hMax"] - detail["hMin"]) / 65535
        )
        types = meta["objects"]["types"]
        objects = np.frombuffer(
            z.read("objects.bin"),
            dtype=[
                ("kind", "<u2"),
                ("pad", "<u2"),
                ("pos", "<f4", 3),
                ("axes", "<f4", (3, 3)),
            ],
        )
    types_in_use = np.array(
        [t["kind"] in ("building", "rock", "wall", "deck") for t in types]
    )
    objects = objects[types_in_use[objects["kind"]]]
    objects = objects[abs(np.linalg.det(objects["axes"])) > 1e-8]
    low = np.array([types[i]["min"] for i in objects["kind"]])
    high = np.array([types[i]["max"] for i in objects["kind"]])
    center = objects["pos"] + np.einsum("ni,nij->nj", (low + high) / 2, objects["axes"])
    extent = np.einsum("ni,nij->nj", (high - low) / 2, abs(objects["axes"]))
    inverse = np.linalg.inv(objects["axes"].astype(float))

    bins = build_bins(center,extent)
    water = meta.get("waterLevel", 0)
    cell = detail["cellM"]
    offset = np.array([detail["x0"], detail["z0"]])
    shape = np.array([detail["w"], detail["h"]])
    missing = set()

    def clearance(points):
        grid = (points[:, [0, 2]] - offset) / cell
        inside = ((grid >= 0) & (grid < shape - 1)).all(1)
        x, z = np.clip(grid, 0, shape - 1.00001).T
        i, j = x.astype(int), z.astype(int)
        f, k = x - i, z - j
        surface = (1 - k) * ((1 - f) * heights[j, i] + f * heights[j, i + 1]) + k * (
            (1 - f) * heights[j + 1, i] + f * heights[j + 1, i + 1]
        )
        return np.where(inside, points[:, 1] - surface, np.nan)

    def candidates(points):
        # Walk tiles at intervals <= 16 m, including neighbours to cover corners.
        ids = set()
        tiles = np.floor(points[:, [0, 2]] / 32).astype(int)
        for x, z in set(map(tuple, tiles)):
            for i in range(x - 1, x + 2):
                for j in range(z - 1, z + 2):
                    ids.update(bins.get((i, j), ()))
        if not ids:
            return []
        idx = np.fromiter(ids, int)
        return idx[
            (
                (center[idx] + extent[idx] >= points.min(0))
                & (center[idx] - extent[idx] <= points.max(0))
            ).all(1)
        ]

    def test(path, deck=False):
        start = path[:-1]
        direction = np.diff(path, axis=0)
        direction = np.where(abs(direction) < 1e-12, 1e-12, direction)
        flags = set()
        for idx in candidates(path):
            obj = objects[idx]
            item = types[obj["kind"]]
            if deck and item["kind"] != "deck":
                continue
            # Segment/slab test. Never skip a thin wall between samples.
            a = (center[idx] - extent[idx] - start) / direction
            b = (center[idx] + extent[idx] - start) / direction
            mask = np.maximum(0, np.minimum(a, b).max(1)) <= np.minimum(
                1, np.maximum(a, b).min(1)
            )
            if not mask.any():
                continue
            ii = np.flatnonzero(mask)
            local = (path[ii[0] : ii[-1] + 2] - obj["pos"]) @ inverse[idx]
            name = item["name"].lower()
            nodes = mesh(name)
            if nodes is None:
                if intersects(
                    local, [(np.zeros(3), np.eye(3), [low[idx], high[idx]], None)]
                ):
                    flags.add("unknown")
                    missing.add(name)
            elif intersects(local, nodes):
                flags.add(item["kind"])
                if deck:
                    return flags
        return flags

    def tracks(positions):
        positions[:, 1] += water
        delta = clearance(positions)
        supported = []
        # Seek an actual deck near the recorded height. Do not snap tanks below
        # a bridge to its top or modify the underlying terrain grid.
        for point in positions[delta > 0.75]:
            if "deck" in test(point + np.array([[0, -0.4, 0], [0, 0.4, 0]]), True):
                supported.append(point)
        if supported:
            elevated = np.unique(
                np.rint(np.array(supported)[:, [0, 2]] * 2).astype(int), axis=0
            ).tolist()
        else:
            elevated = []
        return dict(
            samples=len(delta),
            inside=int(np.isfinite(delta).sum()),
            elevated=elevated,
            supported=len(supported),
            above=int((delta > 0.75).sum()),
            vertical=np.nanpercentile(abs(delta), [50, 95, 99]).round(4).tolist(),
        )

    def trace(path):
        path = path.copy()
        path[:, 1] += water
        lengths = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
        if lengths[-1] <= 10:
            return "unknown"
        # Keep all original bends in the arc, plus short intervals for terrain.
        d = np.unique(
            np.r_[
                np.arange(5, lengths[-1] - 5, 0.5),
                lengths[(lengths > 5) & (lengths < lengths[-1] - 5)],
                lengths[-1] - 5,
            ]
        )
        points = np.stack([np.interp(d, lengths, c) for c in path.T], 1)
        delta = clearance(points)
        if not np.isfinite(delta).all():
            return "unknown"
        # Coarser object segments still retain every original arc vertex.
        keep = np.unique(
            np.r_[
                np.arange(0, len(d), 28),
                np.flatnonzero(np.isin(d, lengths)),
                len(d) - 1,
            ]
        )
        flags = test(points[keep])
        if delta.min() < -0.5:
            flags.add("terrain")
        return "+".join(sorted(flags)) or "clear"

    return trace, tracks, missing, water


def classify(trace, path):
    base = trace(path)
    if "unknown" in base:
        return base, "unknown"
    for distance in (0.5, 1):
        trials = [
            trace(path + delta)
            for delta in [
                (distance, 0, 0),
                (-distance, 0, 0),
                (0, 0, distance),
                (0, 0, -distance),
            ]
        ]
        if any("unknown" in result for result in trials):
            return base, "unknown"
        if any((result == "clear") != (base == "clear") for result in trials):
            return base, str(distance)
    return base, "stable"


def analyze(db, sid, level, fingerprint, replay, terrain_root):
    with zipfile.ZipFile(replay) as archive:
        manifest = json.loads(archive.read("manifest.json"))
        require(
            manifest["source"]["sessionId"].lower().zfill(16) == sid
            and Path(manifest["match"]["level"]).stem == level
        )
        shots = json.loads(archive.read("shots.json"))
        raw = archive.read("tracks.bin")
    trace, tracks, missing, water = terrain(terrain_root / (level + ".wtt"))
    xyz = np.array(
        db.execute("SELECT x,y,z FROM positions WHERE session_id=?", (sid,)).fetchall(),
        float,
    )
    stats = tracks(xyz)
    rows = []
    for num, k, v, t, tx, ty, tz, team in db.execute(
        """SELECT event_no,killer_unit,victim_unit,fire_ms,target_x,target_y,target_z,p.team
        FROM engagements e JOIN firing_positions f USING(session_id,event_no)
        LEFT JOIN players p ON e.session_id=p.session_id AND e.killer_slot=p.slot
        WHERE e.session_id=? AND victim_kind='ground' AND attribution='aligned' ORDER BY event_no""",
        (sid,),
    ):
        sh = next(
            s
            for s in shots["shots"]
            if s.get("kill") and s["unit"] == k and s.get("hit") == v and s["t"] == t
        )
        path = np.stack(
            [
                np.frombuffer(
                    raw, "<f4", sh["n"], shots["columns"][axis]["offset"] + sh["p0"] * 4
                )
                for axis in "xyz"
            ],
            axis=1,
        ).astype(float)
        # Straight sightline to the target at firing time, separate from the
        # reconstructed shell trajectory to a potentially moving vehicle.
        los = np.array([path[0], [tx, ty + 1.2, tz]])
        arc, edge = classify(trace, path)
        sight, sightEdge = classify(trace, los)
        rows.append(
            dict(
                event=num,
                t=t,
                team=team,
                arc=arc,
                edge=edge,
                sight=sight,
                sightEdge=sightEdge,
                start=path[0, [0, 2]].round(3).tolist(),
                end=path[-1, [0, 2]].round(3).tolist(),
                target=[tx, tz],
            )
        )
    return dict(
        version=1,
        session=sid,
        fingerprint=fingerprint,
        level=level,
        water=water,
        stats=stats,
        paths=rows,
        missing=sorted(missing),
    )


def collision_cache(file):
    """Local viewer cache, per model rather than per instance. Never bundle game data."""
    with zipfile.ZipFile(file) as archive:
        meta = json.loads(archive.read("terrain.json"))
    output = file.with_suffix(".collision.bin")
    temp = output.with_suffix(".tmp")
    # Model name guards against type reordering across terrain rebuilds.
    with temp.open("wb") as f:
        f.write(b"TTC1")
        for item in meta["objects"]["types"]:
            if item["kind"] == "tree":
                continue
            nodes = mesh(item["name"].lower())
            if not nodes:
                continue
            parts = []
            for origin, inverse, box, triangles in nodes:
                if triangles is None:
                    corners = np.array(
                        [
                            [box[(i >> axis) & 1, axis] for axis in range(3)]
                            for i in range(8)
                        ]
                    )
                    triangles = corners[
                        [
                            [0, 1, 2],
                            [1, 2, 3],
                            [4, 5, 6],
                            [5, 6, 7],
                            [0, 2, 4],
                            [2, 4, 6],
                            [1, 3, 5],
                            [3, 5, 7],
                            [0, 1, 4],
                            [1, 4, 5],
                            [2, 3, 6],
                            [3, 6, 7],
                        ]
                    ]
                parts.append(triangles @ np.linalg.inv(inverse) + origin)
            vertices = np.concatenate(parts).astype("<f4")
            key = item["name"].encode()
            f.write(struct.pack("<II", len(key), vertices.size))
            f.write(key)
            f.write(b"\0" * (-len(key) % 4))
            f.write(vertices.tobytes())
    temp.replace(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sessions", type=Path)
    parser.add_argument("game", type=Path)
    parser.add_argument("terrain", type=Path)
    parser.add_argument("--only", nargs="+")
    args = parser.parse_args()
    db = sqlite3.connect(
        (args.sessions / "ground.sqlite").resolve().as_uri() + "?mode=ro", uri=True
    )
    files = {p.stem.lower().zfill(16): p for p in args.sessions.glob("*.wtr")}
    index_resources(args.game)
    if not resources:
        parser.error("No game collision resources")
    cached = set()
    for sid, level, stamp in db.execute(
        "SELECT session_id,map,fingerprint FROM matches ORDER BY session_id"
    ).fetchall():
        if args.only and sid not in args.only:
            continue
        require(
            re.fullmatch("[0-9a-f]{16}", sid) and re.fullmatch("[a-zA-Z0-9_-]+", level)
        )
        if level not in cached:
            collision_cache(args.terrain / (level + ".wtt"))
            cached.add(level)
        report = analyze(db, sid, level, stamp, files[sid], args.terrain)
        out = args.sessions / (sid + ".geometry.json")
        temp = out.with_suffix(".tmp")
        temp.write_text(
            json.dumps(report, allow_nan=False, separators=(",", ":")), encoding="utf8"
        )
        temp.replace(out)
        print(
            sid,
            level,
            len(report["paths"]),
            report["stats"]["supported"],
            len(report["missing"]),
            flush=True,
        )


if __name__ == "__main__":
    main()
