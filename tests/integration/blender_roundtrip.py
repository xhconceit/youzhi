"""Blender-only integration fixture, using independent sessions for each step."""

import json
import math
import struct
import sys
from itertools import product
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
BASELINE = ROOT / "production/characters/character-001/calibration/baseline.json"
HEIGHT = json.loads(BASELINE.read_text(encoding="utf-8"))["height"]["targetMm"] / 1000
# Character right, left, front and crown. Unequal lengths expose a mirror.
POINTS = [(-0.1, 0, 0), (0.2, 0, 0), (0, -0.3, 0), (0, 0, HEIGHT)]
FACES = [(0, 1, 2), (0, 3, 1), (1, 3, 2), (2, 3, 0)]
# Render pixels, pixel aspect and lens shifts. Pixel aspect can change the AUTO fit.
FRAMES = {
    "landscape": (1200, 800, 1, 1, 0, 0),
    "portrait": (800, 1200, 1, 1, 0.08, -0.06),
    "tall-pixels": (1000, 900, 1, 1.5, -0.07, 0.09),
    "wide-pixels": (1200, 800, 2, 1, 0.05, 0.07),
}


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
    check(b"private-fixture" not in data, "unrelated custom property leaked into GLB")
    magic, version, size, length, tag = struct.unpack_from("<4sIII4s", data)
    check((magic, version, size, tag) == (b"glTF", 2, len(data), b"JSON"), "invalid GLB")
    end = 20 + length
    doc = json.loads(data[20:end])
    for camera in doc["cameras"]:
        check(set(camera.get("extras", {})) == {"youzhiProjection"}, "unexpected camera extras")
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
    check(points == {(x, z, -y) for x, y, z in POINTS}, "expected glTF +Y up and +Z forward")


def projection_samples(scene, camera, standard):
    render = scene.render
    w, h = render.resolution_x, render.resolution_y
    matrix = camera.calc_matrix_camera(
        bpy.context.evaluated_depsgraph_get(),
        x=w,
        y=h,
        scale_x=render.pixel_aspect_x,
        scale_y=render.pixel_aspect_y,
    )
    inverse = matrix.inverted()
    samples = []

    def measure(local, expected):
        world = camera.matrix_world @ local
        uv = world_to_camera_view(scene, camera, world)
        pixel = [uv.x * w, (1 - uv.y) * h]
        check(math.dist(pixel, expected) <= 0.25, f"{camera.name}: {pixel} vs {expected}")
        samples.append({"world": list(world), "pixel": pixel, "depth": -local.z})

    # Sample actual pixel centres at two axial depths, including off-axis views.
    corners = list(product((0.5, w - 0.5), (0.5, h - 0.5)))
    for depth in (2, 4):
        clip = matrix @ Vector((0, 0, -depth, 1))
        for u, v in [(w / 2, h / 2), *corners]:
            clip.x = (2 * u / w - 1) * clip.w
            clip.y = (1 - 2 * v / h) * clip.w
            point = inverse @ clip
            measure(point.xyz / point.w, (u, v))
    if standard:
        # STD-02 A/B guard against a common error in both projection directions.
        perspective = camera.data.type == "PERSP"
        measure(Vector((0.5, 0.25, -2)), (700, 350) if perspective else (800, 300))
        measure(Vector((1, 0.5, -4)), (700, 350) if perspective else (1000, 200))
    return samples


def export_fixtures(glb):
    sys.path.insert(0, str(ROOT / "tools" / "asset-pipeline" / "blender"))
    from character_glb import export_character_glb

    export_character_glb(glb)
    check_glb(glb)
    scene = bpy.context.scene
    render = scene.render
    cameras = []
    for kind, fit in product(("PERSP", "ORTHO"), ("AUTO", "HORIZONTAL", "VERTICAL")):
        camera = scene.camera
        if cameras:
            camera = camera.copy()
            camera.data = camera.data.copy()
            scene.collection.objects.link(camera)
        camera.name = f"{kind}-{fit}"
        data = camera.data
        data.type, data.sensor_fit = kind, fit
        data.sensor_height, data.lens, data.ortho_scale = 24, 12, 2
        data.clip_start, data.clip_end = 0.1, 10
        cameras.append(camera)

    cases = {}
    for name, (w, h, px, py, sx, sy) in FRAMES.items():
        render.resolution_x, render.resolution_y = w, h
        render.pixel_aspect_x, render.pixel_aspect_y = px, py
        for camera in cameras:
            camera.data.shift_x, camera.data.shift_y = sx, sy
        bpy.context.view_layer.update()
        samples = {
            c.name: projection_samples(
                scene, c, name == "landscape" and c.data.sensor_fit == "VERTICAL"
            )
            for c in cameras
        }
        cases[name] = {"width": w, "height": h, "samples": samples}
        path = glb.with_name(f"{name}.glb")
        export_character_glb(path)
        check_glb(path)
    glb.with_suffix(".json").write_text(json.dumps(cases, allow_nan=False), encoding="utf-8")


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
        camera = bpy.data.objects.new("front-camera", bpy.data.cameras.new("front-camera"))
        camera.location = (0, -5, HEIGHT / 2)
        camera.rotation_euler.x = math.pi / 2
        scene.collection.objects.link(camera)
        scene.camera = camera
        for owner in (scene, mesh, camera, camera.data):
            owner["internal"] = "private-fixture"
        check_scene()
        bpy.ops.wm.save_as_mainfile(filepath=source)
    elif step == "export":
        bpy.ops.wm.open_mainfile(filepath=source, load_ui=False, use_scripts=False)
        check_scene()
        export_fixtures(glb)
    elif step == "import":
        bpy.ops.import_scene.gltf(filepath=str(glb))
        check_scene()
    else:
        raise ValueError(step)
    (location / (step + ".ok")).write_text(step, encoding="utf-8")
    print(f"PASS {step} · Blender {actual['version']} · {HEIGHT:.3f} m")


main()
