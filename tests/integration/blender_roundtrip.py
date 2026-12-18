"""Blender-only integration fixture, using independent sessions for each step."""

import json
import struct
import sys
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[2]
BASELINE = ROOT / "production/characters/character-001/calibration/baseline.json"
HEIGHT = json.loads(BASELINE.read_text(encoding="utf-8"))["height"]["targetMm"] / 1000
# Distinct axis lengths expose transposition, mirroring and unit errors.
POINTS = [(0, 0, 0), (0.2, 0, 0), (0, 0.3, 0), (0, 0, HEIGHT)]
FACES = [(0, 2, 1), (0, 1, 3), (1, 2, 3), (2, 0, 3)]


def check(condition, message):
    if not condition:
        raise RuntimeError("YZ-BLD-003 · " + message)


def check_scene():
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    check(len(meshes) == 1, "unexpected mesh count")
    obj = meshes[0]
    check(len(obj.data.polygons) == len(FACES), "face count changed")
    points = {tuple(round(x, 5) for x in obj.matrix_world @ v.co) for v in obj.data.vertices}
    check(points == set(POINTS), "source geometry or world transform changed")


def check_glb(path):
    # A symmetric importer/exporter error could survive round-trip testing.
    # Also verify coordinates directly in this fixture's uncompressed GLB.
    data = path.read_bytes()
    magic, version, size, length, tag = struct.unpack_from("<4sIII4s", data)
    check((magic, version, size, tag) == (b"glTF", 2, len(data), b"JSON"), "invalid GLB")
    end = 20 + length
    doc = json.loads(data[20:end])
    check(data[end + 4 : end + 8] == b"BIN\x00", "missing binary chunk")
    primitive = doc["meshes"][0]["primitives"][0]
    accessor = doc["accessors"][primitive["attributes"]["POSITION"]]
    check(accessor["type"] == "VEC3" and accessor["componentType"] == 5126, "position format")
    view = doc["bufferViews"][accessor["bufferView"]]
    start = end + 8 + view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
    stride = view.get("byteStride", 12)
    points = set()
    for i in range(accessor["count"]):
        xyz = struct.unpack_from("<3f", data, start + i * stride)
        points.add(tuple(round(v, 5) for v in xyz))
    check(points == {(x, z, -y) for x, y, z in POINTS}, "expected glTF +Y up and -Z forward")


def main():
    step, folder = sys.argv[sys.argv.index("--") + 1 :]
    location = Path(folder)
    source = str(location / "calibration.blend")
    glb = location / "calibration.glb"
    expected = json.loads((ROOT / "tools/config/blender.json").read_text(encoding="utf-8"))
    actual = {
        "version": ".".join(map(str, bpy.app.version)),
        "buildHash": bpy.app.build_hash.decode("ascii"),
    }
    check(actual == expected, f"expected {expected}, found {actual}")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if step == "create":
        scene = bpy.context.scene
        scene.unit_settings.system = "METRIC"
        scene.unit_settings.scale_length = 1
        mesh = bpy.data.meshes.new("axis-check")
        mesh.from_pydata(POINTS, [], FACES)
        scene.collection.objects.link(bpy.data.objects.new(mesh.name, mesh))
        check_scene()
        bpy.ops.wm.save_as_mainfile(filepath=source)
    elif step == "export":
        bpy.ops.wm.open_mainfile(filepath=source, load_ui=False, use_scripts=False)
        check_scene()
        bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", export_yup=True)
        check_glb(glb)
    elif step == "import":
        bpy.ops.import_scene.gltf(filepath=str(glb))
        check_scene()
    else:
        raise ValueError(step)
    (location / (step + ".ok")).write_text(step, encoding="utf-8")
    print(f"PASS {step} · Blender {actual['version']} · {HEIGHT:.3f} m")


main()
