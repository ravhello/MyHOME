#!/usr/bin/env python3
"""Build a read-only showcase of MyHOME command frames and fictional room states."""

from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
from typing import Callable

from build_energy_replay import FEATURE_REVISION


FIXTURE_PATH = Path(__file__).resolve().parents[1] / "docs" / "assets" / "home-showcase.json"
COMPONENT_PATH = Path("custom_components/myhome")
COMMAND_MODULES = ("scenario", "thermo", "audio")


def check_feature_source(checkout: Path) -> None:
    git = ["git", "--no-optional-locks", "-C", str(checkout)]
    head = subprocess.run(
        [*git, "rev-parse", "--verify", "HEAD"],
        check=True,
        text=True,
        capture_output=True,
    ).stdout.strip()
    if head != FEATURE_REVISION:
        raise ValueError(f"Expected MyHOME feature revision {FEATURE_REVISION}, found {head}.")
    paths = [(COMPONENT_PATH / f"{name}.py").as_posix() for name in COMMAND_MODULES]
    subprocess.run([*git, "diff", "--quiet", "HEAD", "--", *paths], check=True)


def import_command_module(checkout: Path, name: str):
    source = checkout / COMPONENT_PATH / f"{name}.py"
    spec = importlib.util.spec_from_file_location(f"myhome_showcase_{name}", source)
    if spec is None or spec.loader is None:
        raise ImportError(f"Unable to load public command builder {source}.")
    module = importlib.util.module_from_spec(spec)
    # Dataclasses resolve annotations through their defining module.
    sys.modules[spec.name] = module
    try:
        spec.loader.exec_module(module)
    except Exception:
        sys.modules.pop(spec.name)
        raise
    return module


def build_step(
    *,
    step_id: str,
    label: str,
    service: str,
    who: int,
    builder: Callable[..., str],
    parameters: dict,
    expected_frame: str,
    state_before: str | float | int,
    state_after: str | float | int,
    display_before: str,
    display_after: str,
) -> dict:
    frame = builder(**parameters)
    if frame != expected_frame:
        raise ValueError(f"{builder.__name__} returned {frame!r}, expected {expected_frame!r}.")
    return {
        "id": step_id,
        "label": label,
        "service": f"myhome.{service}",
        "method": parameters["operation"],
        "who": who,
        "builder": builder.__name__,
        "parameters": parameters,
        "frame": frame,
        "state_before": state_before,
        "state_after": state_after,
        "display_before": display_before,
        "display_after": display_after,
    }


def build_replay(checkout: Path) -> dict:
    check_feature_source(checkout)
    scenario, thermo, audio = (import_command_module(checkout, name) for name in COMMAND_MODULES)
    steps = [
        build_step(
            step_id="scene",
            label="Reading scene",
            service=scenario.SERVICE_SCENARIO_COMMAND,
            who=0,
            builder=scenario.build_scenario_command,
            parameters={"where": "87", "operation": "activate", "scenario": 3},
            expected_frame="*0*3*87##",
            state_before="inactive",
            state_after="active",
            display_before="Inactive",
            display_after="Active",
        ),
        build_step(
            step_id="temperature",
            label="Heating target",
            service=thermo.SERVICE_THERMO_ZONE_COMMAND,
            who=4,
            builder=thermo.build_zone_command,
            parameters={"where": "84", "operation": "manual", "mode_family": "heat", "temperature": 21.0},
            expected_frame="*#4*84*#14*0210*1##",
            state_before=19.0,
            state_after=21.0,
            display_before="19.0 °C",
            display_after="21.0 °C",
        ),
        build_step(
            step_id="audio",
            label="Speaker volume",
            service=audio.SERVICE_AUDIO_ZONE_COMMAND,
            who=22,
            builder=audio.build_audio_zone_command,
            parameters={"area": 8, "point": 7, "operation": "set_volume", "volume": 24},
            expected_frame="*#22*3#8#7*#1*23##",
            state_before=16,
            state_after=24,
            display_before="16 / 32",
            display_after="24 / 32",
        ),
    ]

    state = {step["id"]: step["state_before"] for step in steps}
    for step in steps:
        step["room_state_before"] = state
        state = {**state, step["id"]: step["state_after"]}
        step["room_state_after"] = state

    return {
        "schema_version": 1,
        "simulation": True,
        "room": "Reading room",
        "source_revision": FEATURE_REVISION,
        "steps": steps,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--feature-checkout", type=Path, required=True, help="Checkout of the published feature revision.")
    parser.add_argument("--check", action="store_true", help="Verify the committed replay matches the command builders.")
    args = parser.parse_args()
    generated = json.dumps(build_replay(args.feature_checkout.resolve()), ensure_ascii=False, indent=2) + "\n"
    if args.check:
        if not FIXTURE_PATH.is_file() or FIXTURE_PATH.read_text(encoding="utf-8") != generated:
            parser.exit(1, "The committed room replay differs from the public command builders.\n")
        print("The three synthetic room actions match the public MyHOME command builders.")
        return
    FIXTURE_PATH.parent.mkdir(parents=True, exist_ok=True)
    FIXTURE_PATH.write_text(generated, encoding="utf-8", newline="\n")
    print(FIXTURE_PATH)


if __name__ == "__main__":
    main()
