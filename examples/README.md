# Sanitized Examples

These files are intentionally generic and contain no real MAC addresses, passwords, hosts, entity IDs or dashboards from a personal installation.

## Files

- `configuration.example.yaml`
  Home Assistant snippets for optional packages and YAML dashboards.
- `myhome.example.yaml`
  Standalone device configuration for multiple MyHOME gateways, with lights, shutters, thermoregulation, load control, scene programmer, alarm panel, lighting management and video.
- `secrets.example.yaml`
  Placeholders for values that should never be committed.
- `packages/`
  Reusable patterns for Google Home bridges, service wrappers and scenario status sensors.
- `lovelace/`
  YAML dashboards for audio/radio and thermoregulation.
- `google_assistant/`
  Example `entity_config` entries for exposing MyHOME entities safely.

## Gateway and device setup

1. Copy `myhome.example.yaml` to `myhome.yaml` in your Home Assistant configuration directory. Replace the placeholder gateway MACs, OpenWebNet addresses and entity IDs with values for your installation.
2. In **Settings → Devices & services → Add integration**, select **MyHOME** and add your gateway. Supply the gateway credentials there if requested.
3. MyHOME reads `/config/myhome.yaml` by default. If your configuration is stored elsewhere, set the device file path in the integration options. Keep this file separate from `configuration.yaml`, which should have no top-level `myhome:` key.

## Optional packages and dashboards

Merge the relevant sections from `configuration.example.yaml` into your existing Home Assistant configuration. Copy only the packages and dashboards you need into the corresponding directories and adapt their entity IDs. For packages loaded with `!include_dir_named`, rename each selected `*.example.yaml` file to `*.yaml` so its filename becomes a valid package name.

The Google Assistant example provides only an `entity_config` mapping. Use it under an existing [Google Assistant integration](https://www.home-assistant.io/integrations/google_assistant/), with that integration's own credentials and project settings.

Store gateway credentials in the UI-managed integration entry and keep any secrets for optional Home Assistant packages in a private `secrets.yaml`. The standalone `myhome.yaml` file uses plain YAML.

## Placeholders used here

- `00:03:50:AA:BB:CC` and similar values are fake MAC addresses.
- `YOUR_*` values are placeholders only.
- Example entity IDs are intentionally generic and may differ from your installation.
