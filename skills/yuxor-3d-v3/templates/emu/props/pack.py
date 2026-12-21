"""Pack a Forma model as static arrays, so Three.js can use it synchronously and Remotion can render offline.

usage: python pack.py <model.glb> [<model.json>]        default output: next to the glb, with the same name and .json

Every node of the glb becomes one part: its name, scale, rotation and offset, the colour role of its material, and
the positions and indices of its mesh. The film loads the parts with a plain `import` (no request at render time)
and gives each one a material by role.
"""
import argparse
import json
import pathlib
import struct
import sys

ap = argparse.ArgumentParser(description="Pack a Forma glb as static arrays for Three.js.")
ap.add_argument("glb", help="the model, built with: forma-3d eval --scene --strict --out <model>.glb <model>.forma")
ap.add_argument("out", nargs="?", help="output JSON (default: the glb's name with .json)")
args = ap.parse_args()

src = pathlib.Path(args.glb)
if not src.is_file():
    sys.exit(f"model not found: {src}")
b = src.read_bytes()
if b[:4] != b"glTF":
    sys.exit(f"not a glb file: {src}")
end = 20 + struct.unpack_from("<I", b, 12)[0]  # the JSON chunk comes first
d = json.loads(b[20:end].decode("utf-8").rstrip("\x00 "))


def data(idx):
    a = d["accessors"][idx]
    v = d["bufferViews"][a["bufferView"]]
    fmt = {5126: "f", 5125: "I", 5123: "H"}[a["componentType"]]
    count = a["count"] * (3 if a["type"] == "VEC3" else 1)
    return [round(x, 6) for x in struct.unpack_from("<" + str(count) + fmt, b, end + 8 + v["byteOffset"])]


parts = []
for node in d["nodes"]:
    p = d["meshes"][node["mesh"]]["primitives"][0]
    parts.append(dict(name=node["name"], scale=node.get("scale", [1, 1, 1]), rotation=node.get("rotation", [0, 0, 0, 1]),
                      offset=node.get("translation", [0, 0, 0]), role=d["materials"][p["material"]]["name"],
                      positions=data(p["attributes"]["POSITION"]), indices=data(p["indices"])))
out = pathlib.Path(args.out) if args.out else src.with_suffix(".json")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(parts, separators=(",", ":")), encoding="utf-8")
print(f"{len(parts)} parts packed into {out}")
