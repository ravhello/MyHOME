# MyHOME · OpenWebNet extensions

[![Portfolio checks](https://github.com/ravhello/MyHOME/actions/workflows/portfolio.yml/badge.svg)](https://github.com/ravhello/MyHOME/actions/workflows/portfolio.yml)

A historical fork of [OpenWebNet-HA/MyHOME](https://github.com/OpenWebNet-HA/MyHOME)
with typed OpenWebNet services for BTicino installations in Home Assistant.

**[Explore the Home Assistant showcase](https://ravhello.github.io/MyHOME/)** · [Watch the HD walkthrough](https://ravhello.github.io/MyHOME/assets/myhome-showcase.mp4) · [Extension source](https://github.com/ravhello/MyHOME/tree/feat/openwebnet-expansion-and-examples) · [Current upstream installation](https://openwebnet-ha.github.io/MyHOME/latest/getting-started/installation/)

![A Home Assistant dashboard requests a BTicino reading scene, sets the heat target to 21 °C and adjusts zone audio to 24 out of 32](docs/assets/myhome-showcase.gif)

Follow one simulated comfort routine. Request a scene, set the heating target,
then adjust the room's radio volume. The showcase uses the extension's real
OpenWebNet command builders. Open the frame details to see how each Home
Assistant service becomes a protocol command for the BTicino gateway.

## What the extension adds

The [extension branch](https://github.com/ravhello/MyHOME/tree/feat/openwebnet-expansion-and-examples) packages OpenWebNet operations as Home
Assistant services with named arguments and structured readbacks. It also
provides reusable examples with fictional entity names and placeholder secrets.

| Area | Examples in the extension branch |
| --- | --- |
| Metering and diagnostics | Active power, energy history, gateway firmware and uptime |
| Scenes and virtual controls | Scenario activation, scene programmer and CEN/CEN Plus controls |
| Climate and media | Thermoregulation, audio zones, radio and video helpers |
| Setup and dashboards | Gateway and entity YAML, packages and sample Lovelace views |

The [service reference](https://github.com/ravhello/MyHOME/blob/feat/openwebnet-expansion-and-examples/docs/extended-openwebnet-services.md)
and [example configuration](https://github.com/ravhello/MyHOME/tree/feat/openwebnet-expansion-and-examples/examples)
describe the branch.

## Project history

The extension was based on MyHOME `0.9.3` and proposed in
[upstream PR #211](https://github.com/OpenWebNet-HA/MyHOME/pull/211). The
maintainers closed the pull request without merging it during the transition to
v2. For current Home Assistant installations, follow the
[upstream installation guide](https://openwebnet-ha.github.io/MyHOME/latest/getting-started/installation/).

The OpenWebNet-HA contributors maintain the upstream integration. This
historical fork and its extension use the [AGPL-3.0 license](LICENSE).

## Verify the showcase

From this checkout, prepare a separate checkout of the published extension
revision and run the offline checks with Python 3.13 in a virtual environment.

```sh
git fetch origin feat/openwebnet-expansion-and-examples
git worktree add --detach ../myhome-extension e47e0aa6b630d926edf054bc183238937eb90080
python -m pip install OWNd==0.7.48 pytest PyYAML
python tools/build_home_showcase.py --feature-checkout ../myhome-extension --check
cd ../myhome-extension
python -m pytest tests -q
```

The check generates the three command frames from fictional device settings.
The dashboard effects are simulated. The verification runs locally without a
Home Assistant instance or a gateway.
