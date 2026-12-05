#!/usr/bin/env python3
"""Build a synthetic readback using the published MyHOME feature parser."""

from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path
import subprocess


FEATURE_REVISION = "e47e0aa6b630d926edf054bc183238937eb90080"
FIXTURE_PATH = Path(__file__).resolve().parents[1] / "docs" / "assets" / "readback-replay.json"
PARSER_PATH = "custom_components/myhome/energy.py"
LOADER_PATH = "tests/_module_loader.py"
SYNTHETIC_ADDRESS = "79#0"
SYNTHETIC_WATTS = 28


def load_energy_parser(checkout: Path):
    git = ["git", "--no-optional-locks", "-C", str(checkout)]
    head = subprocess.run(
        [*git, "rev-parse", "--verify", "HEAD"],
        check=True,
        text=True,
        capture_output=True,
    ).stdout.strip()
    if head != FEATURE_REVISION:
        raise ValueError(f"Expected MyHOME feature revision {FEATURE_REVISION}, found {head}.")
    diff = subprocess.run([*git, "diff", "--quiet", "HEAD", "--", PARSER_PATH, LOADER_PATH])
    if diff.returncode != 0:
        raise ValueError("Expected the published parser and test loader with their original contents.")

    # Use the feature branch's test loader to avoid importing the Home Assistant integration.
    loader_path = checkout / LOADER_PATH
    spec = importlib.util.spec_from_file_location("myhome_feature_test_loader", loader_path)
    if spec is None or spec.loader is None:
        raise ImportError(f"Unable to load the feature test helper at {loader_path}")
    loader = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loader)
    return loader.load_module("energy")


def build_replay(checkout: Path) -> dict:
    energy = load_energy_parser(checkout)
    request = energy.REQUEST_ACTIVE_POWER
    request_frame = energy.build_energy_request(request, SYNTHETIC_ADDRESS)
    response_frame = f"*#18*{SYNTHETIC_ADDRESS}*113*{SYNTHETIC_WATTS}##"
    readback = energy.build_energy_response(request, [response_frame])
    record = readback["record"]
    if record != {"kind": request, "where": SYNTHETIC_ADDRESS, "value_w": SYNTHETIC_WATTS}:
        raise ValueError("The published MyHOME parser did not return the expected synthetic readback.")
    return {
        "schema_version": 1,
        "simulation": True,
        "service": f"myhome.{energy.SERVICE_ENERGY_REQUEST}",
        "request": request,
        "request_frame": request_frame,
        "response_frame": response_frame,
        "value_w": record["value_w"],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--feature-checkout", type=Path, required=True, help="Checkout of the published feature revision.")
    parser.add_argument("--check", action="store_true", help="Verify the committed replay matches the parser output.")
    args = parser.parse_args()
    generated = json.dumps(build_replay(args.feature_checkout.resolve()), indent=2) + "\n"
    if args.check:
        if not FIXTURE_PATH.is_file() or FIXTURE_PATH.read_text(encoding="utf-8") != generated:
            parser.exit(1, "The committed energy replay differs from the parser output.\n")
        print("The 28 W synthetic replay matches the published MyHOME parser.")
        return
    FIXTURE_PATH.parent.mkdir(parents=True, exist_ok=True)
    FIXTURE_PATH.write_text(generated, encoding="utf-8", newline="\n")
    print(FIXTURE_PATH)


if __name__ == "__main__":
    main()
