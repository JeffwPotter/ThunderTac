"""Extract Ground RB objective icons from unpacked mission files."""
import json
import sys
from pathlib import Path


def slides(obj):
    if isinstance(obj, list):
        for child in obj:
            yield from slides(child)
    if isinstance(obj, dict):
        if obj.get("difficulty", "realistic") == "realistic" and "icon" in obj:
            yield obj
        for child in obj.values():
            yield from slides(child)


def points(data):
    areas = data.get("areas", {})
    for slide in slides(data.get("mission_settings", data)):
        icons = slide["icon"]
        if isinstance(icons, dict):
            icons = [icons]
        targets = sorted((i["icontype"], i.get("target")) for i in icons
                         if i.get("icontype", "").lower().startswith("basezone"))
        if targets and all(t in areas for _, t in targets):
            return [[round(areas[t]["tm"][3][i], 2) for i in (0, 2)] for _, t in targets]


if __name__ == "__main__":
    root = Path(sys.argv[1])
    result = {}
    for path in sorted((root / "gamedata/missions/cta/tanks").rglob("*.blk.json")):
        coords = points(json.loads(path.read_text(encoding="utf8")))
        if coords:
            result[path.relative_to(root).with_suffix("").as_posix().lower()] = coords
    out = Path(__file__).resolve().parents[1] / "viewer/web/src/briefingPoints.json"
    out.write_text(json.dumps(result, indent=2, sort_keys=True) + "\n", encoding="utf8")
