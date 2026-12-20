"""Offline check of reconstructed ground kill paths against WTT terrain and static cover.
Run with a dedicated sessions directory, terrain directory, and output CSV. Requires numpy.
"""
import csv
import json
import sqlite3
import sys
import zipfile
from pathlib import Path

import numpy as np


def terrain(file):
    with zipfile.ZipFile(file) as z:
        meta = json.loads(z.read("terrain.json"))
        detail = meta["detail"]
        grid = np.frombuffer(z.read("detail.u16"), "<u2").reshape(detail["h"], detail["w"])
        heights = detail["hMin"] + grid.astype(float)*(detail["hMax"]-detail["hMin"])/65535
        types = meta["objects"]["types"]
        objects = np.frombuffer(z.read("objects.bin"), dtype=[
            ("kind","<u2"), ("pad","<u2"), ("pos","<f4",3), ("axes","<f4",(3,3))])
    types_in_use = np.array([t["kind"] in ("building","rock","wall") for t in types])
    objects = objects[types_in_use[objects["kind"]]]
    objects = objects[abs(np.linalg.det(objects["axes"]))>1e-8]
    low = np.array([types[i]["min"] for i in objects["kind"]])
    high = np.array([types[i]["max"] for i in objects["kind"]])
    center = objects["pos"] + np.einsum("ni,nij->nj",(low+high)/2,objects["axes"])
    extent = np.einsum("ni,nij->nj",(high-low)/2,abs(objects["axes"]))
    inverse = np.linalg.inv(objects["axes"].astype(float))

    def check(path):
        # Sample at most half a metre apart. Omit the endpoints near both vehicles.
        length = np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]
        if length[-1]<11:
            return "short", ""
        d = np.arange(5,length[-1]-5,.5)
        points = np.array([np.interp(d,length,p) for p in path.T]).T
        x = (points[:,0]-detail["x0"])/detail["cellM"]
        z = (points[:,2]-detail["z0"])/detail["cellM"]
        if x.min()<0 or z.min()<0 or x.max()>=detail["w"]-1 or z.max()>=detail["h"]-1:
            return "outside", ""
        i,j = x.astype(int),z.astype(int)
        fx,fz = x-i,z-j
        h = (1-fz)*((1-fx)*heights[j,i]+fx*heights[j,i+1])+fz*((1-fx)*heights[j+1,i]+fx*heights[j+1,i+1])
        flags = set()
        clearance = min(points[:,1]-h)
        if clearance < -0.5:
            flags.add("terrain")
        candidates = np.where(((center+extent>=points.min(axis=0)) &
                               (center-extent<=points.max(axis=0))).all(axis=1))[0]
        for idx in candidates:
            mask = (abs(points-center[idx])<=extent[idx]).all(axis=1)
            if not mask.any():
                continue
            local = (points[mask]-objects["pos"][idx]) @ inverse[idx]
            if ((local>=low[idx]) & (local<=high[idx])).all(axis=1).any():
                flags.add(types[objects["kind"][idx]]["kind"])
        return "+".join(sorted(flags)) or "clear", round(clearance,3)

    return check


def run(sessions, terrain_dir, output):
    db = sqlite3.connect((sessions/"ground.sqlite").as_uri()+"?mode=ro",uri=True)
    with output.open("w",newline="") as csvfile:
        writer = csv.writer(csvfile)
        writer.writerow(["map","session","event","attribution","fire_ms","path_check","min_clearance_m","arc_end"])
        for sid,level in db.execute("SELECT session_id,map FROM matches ORDER BY session_id"):
            replay = next((p for p in sessions.glob("*.wtr") if p.stem.lower().zfill(16)==sid),None)
            if not replay:
                raise ValueError("missing replay "+sid)
            with zipfile.ZipFile(replay) as archive:
                shots = json.loads(archive.read("shots.json"))
                raw = archive.read("tracks.bin")
            check = terrain(terrain_dir/(level+".wtt"))
            for num,k,v,t,quality in db.execute("""SELECT event_no,killer_unit,victim_unit,fire_ms,attribution
                FROM engagements JOIN firing_positions USING(session_id,event_no)
                WHERE session_id=? AND victim_kind='ground'""",(sid,)):
                shot = next((s for s in shots["shots"] if s.get("kill") and s["unit"]==k and
                             s.get("hit")==v and s["t"]==t),None)
                result,clearance = "no_arc",""
                if shot and shot["n"]>=2:
                    path = np.stack([np.frombuffer(raw,"<f4",shot["n"],shots["columns"][axis]["offset"]+
                                     shot["p0"]*4) for axis in "xyz"],axis=1)
                    result,clearance = check(path)
                writer.writerow([level,sid,num,quality,t,result,clearance,shot["end"] if shot else ""])
    db.close()


if __name__ == "__main__":
    run(*(Path(arg).resolve() for arg in sys.argv[1:]))
