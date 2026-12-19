import subprocess
import sys
from pathlib import Path
from unittest.mock import patch

import pytest

import probe


def test_explicit_invalid_path(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    monkeypatch.setenv("BLENDER_BIN", str(tmp_path / "missing"))
    with pytest.raises(FileNotFoundError, match="YZ-BLD-001"):
        probe.find_blender()


def test_path_lookup(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("BLENDER_BIN", raising=False)
    with patch("probe.shutil.which", return_value=sys.executable):
        assert probe.find_blender() == Path(sys.executable).resolve()


def test_handoff_and_cleanup(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("BLENDER_BIN", sys.executable)
    calls: list[tuple[str, Path]] = []

    def record(command: list[str], *, cwd: str, check: bool, timeout: int) -> None:
        if command[0] == "node":
            assert command[1] == str(probe.IMPORT_CHECK)
            assert Path(command[2]) == Path(cwd) / "calibration.glb"
            assert check and timeout > 0
            calls.append(("runtime", Path(cwd)))
            return
        step, folder = command[-2:]
        assert "--disable-autoexec" in command and "--factory-startup" in command
        assert cwd == folder and check and timeout > 0
        calls.append((step, Path(folder)))
        (Path(folder) / (step + ".ok")).touch()

    with patch("probe.subprocess.run", side_effect=record):
        probe.run_probe()
    assert [step for step, _ in calls] == ["create", "export", "runtime", "import"]
    assert len({folder for _, folder in calls}) == 1
    assert not calls[0][1].exists()


def test_missing_receipt(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("BLENDER_BIN", sys.executable)
    with patch("probe.subprocess.run"), pytest.raises(RuntimeError, match="YZ-BLD-002"):
        probe.run_probe()


@pytest.mark.parametrize(
    "error",
    [subprocess.CalledProcessError(1, "blender"), subprocess.TimeoutExpired("blender", 120)],
)
def test_failure_stops_pipeline(
    monkeypatch: pytest.MonkeyPatch,
    error: subprocess.CalledProcessError | subprocess.TimeoutExpired,
) -> None:
    monkeypatch.setenv("BLENDER_BIN", sys.executable)
    with patch("probe.subprocess.run", side_effect=error) as run, pytest.raises(type(error)):
        probe.run_probe()
    run.assert_called_once()
