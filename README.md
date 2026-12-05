# MyHOME · OpenWebNet extensions

[![Portfolio checks](https://github.com/ravhello/MyHOME/actions/workflows/portfolio.yml/badge.svg)](https://github.com/ravhello/MyHOME/actions/workflows/portfolio.yml)

A fork of [OpenWebNet-HA/MyHOME](https://github.com/OpenWebNet-HA/MyHOME) exploring
typed OpenWebNet services for BTicino installations in Home Assistant.

**[Try the offline demo](https://ravhello.github.io/MyHOME/)** · [Extension source](https://github.com/ravhello/MyHOME/tree/feat/openwebnet-expansion-and-examples) · [Current upstream installation](https://github.com/OpenWebNet-HA/MyHOME#installation)

![A lit desk lamp and a tablet showing a simulated 28 W active-power readback](docs/assets/myhome-energy-demo.gif)

The demo replays a synthetic meter response through the fork's published parser.
Press **Read active power** to see a typed `myhome.energy_request` and the
resulting **28 W**. Expand the details to inspect the OpenWebNet request and reply.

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

The extension was proposed in [upstream PR #211](https://github.com/OpenWebNet-HA/MyHOME/pull/211).
It is a historical contribution based on MyHOME `0.9.3`. Upstream subsequently
moved to the v2 architecture. Follow the [upstream releases and installation guide](https://github.com/OpenWebNet-HA/MyHOME)
for current Home Assistant installations.

The original integration is maintained by the OpenWebNet-HA contributors.
This fork and its extension use the same [AGPL-3.0 license](LICENSE).

## Reproduce the readback

From this checkout, prepare a separate checkout of the published extension
revision and run the offline checks with Python 3.13 in a virtual environment.

```sh
git fetch origin feat/openwebnet-expansion-and-examples
git worktree add --detach ../myhome-extension e47e0aa6b630d926edf054bc183238937eb90080
python -m pip install OWNd==0.7.48 pytest PyYAML
python tools/build_energy_replay.py --feature-checkout ../myhome-extension --check
cd ../myhome-extension
python -m pytest tests -q
```

The check uses the published request builder and response parser with a fictional
meter address and reply. It runs locally without Home Assistant or a gateway.
