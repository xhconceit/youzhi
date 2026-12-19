"""Run a disposable Blender round trip without opening the production scene."""

import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DRIVER = ROOT / "tests" / "integration" / "blender_roundtrip.py"
IMPORT_CHECK = ROOT / "tests" / "integration" / "character_import.mjs"


def find_blender() -> Path:
    override = os.environ.get("BLENDER_BIN")
    if override:
        binary = Path(override).expanduser()
    else:
        # On macOS the application bundle is normally absent from PATH.
        binary = Path(shutil.which("blender") or "/Applications/Blender.app/Contents/MacOS/Blender")
    if not binary.is_file() or not os.access(binary, os.X_OK):
        raise FileNotFoundError("YZ-BLD-001 · Set BLENDER_BIN to the Blender executable")
    return binary.resolve()


def run_probe() -> None:
    blender = find_blender()
    with tempfile.TemporaryDirectory(prefix="youzhi-probe-") as work:
        for step in ("create", "export", "import"):
            subprocess.run(
                [
                    str(blender),
                    "--background",
                    "--factory-startup",
                    "--disable-autoexec",
                    "--python-exit-code",
                    "1",
                    "--python",
                    str(DRIVER),
                    "--",
                    step,
                    work,
                ],
                cwd=work,
                check=True,
                timeout=120,
            )
            if not (Path(work) / (step + ".ok")).is_file():
                raise RuntimeError(f"YZ-BLD-002 · Blender did not confirm {step}")
            if step == "export":
                # Exercise the actual runtime loader before Blender reimports the same GLB.
                subprocess.run(
                    ["node", str(IMPORT_CHECK), str(Path(work) / "calibration.glb")],
                    cwd=work,
                    check=True,
                    timeout=30,
                )


if __name__ == "__main__":
    run_probe()
