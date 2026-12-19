"""Export the active Blender scene with static camera framing for loadCharacterGlb."""

import argparse
import math
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    # This module runs inside Blender, outside the pipeline's Python environment.
    bpy: Any
else:
    import bpy


class glTF2ExportUserExtension:
    """Blender glTF export hook. Never enable scene-wide custom property export."""

    is_critical = True

    def gather_camera_hook(self, target: Any, camera: Any, _settings: Any) -> None:
        render = bpy.context.scene.render
        width = render.resolution_x * render.pixel_aspect_x
        height = render.resolution_y * render.pixel_aspect_y
        # Blender expresses both axes in units of the fitted sensor dimension.
        fit = {"AUTO": max(width, height), "HORIZONTAL": width, "VERTICAL": height}[
            camera.sensor_fit
        ]
        dx = camera.shift_x * fit / width
        dy = -camera.shift_y * fit / height  # Three.js view offsets are top-down.
        if not (math.isfinite(dx) and math.isfinite(dy)):
            raise ValueError("YZ-BLD-004 · Non-finite camera shift")
        if target.orthographic is not None:
            # Blender 5.3 writes AUTO extents even for explicit sensor fits.
            target.orthographic.xmag = camera.ortho_scale * width / (2 * fit)
            target.orthographic.ymag = camera.ortho_scale * height / (2 * fit)
        target.extras = {
            "youzhiProjection": {"version": 1, "offsetX": dx, "offsetY": dy},
        }


def export_character_glb(path: Path, **options: Any) -> None:
    """Publish a new GLB only after a successful background export."""
    path = path.absolute()
    if not bpy.app.background or path.suffix.lower() != ".glb":
        raise ValueError("YZ-BLD-004 · Expected background Blender and a .glb destination")
    if path.exists():
        raise FileExistsError(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=path.parent) as folder:
        candidate = Path(folder) / "character.glb"
        # The exporter discovers hooks through enabled add-ons. Register just for
        # this call, without installing an add-on or saving user preferences.
        addons = bpy.context.preferences.addons
        entry = addons.new()
        try:
            entry.module = __name__
            result = bpy.ops.export_scene.gltf(
                filepath=str(candidate),
                export_format="GLB",
                use_active_scene=True,
                export_current_frame=True,
                export_yup=True,
                export_cameras=True,
                export_extras=False,
                **options,
            )
        finally:
            addons.remove(entry)
        if result != {"FINISHED"} or not candidate.is_file():
            raise RuntimeError("YZ-BLD-004 · Character export did not finish")
        path.hardlink_to(candidate)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--static", action="store_true", help="Bake the current frame for review")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    if args.static:
        export_character_glb(
            args.output,
            export_apply=True,
            export_morph=False,
            export_animations=False,
            export_materials="NONE",
        )
    else:
        export_character_glb(args.output)
