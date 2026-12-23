---
sidebar_position: 22
sidebar_label: CLI and MCP room monitoring
description: Connect a Modbus TCP room sensor, check fresh readings and test alarm recovery with tpctl and MCP.
---

# Monitor a server room with tpctl and MCP

When you deploy the same sensor model in another room, repeat the workflow with a separate project file and state file. Verify that the dashboard points to the right device ID. A temperature card can stay at 24 °C after polling stops. Check that the timestamps for temperature, humidity and pressure all advance across two samples.

<video controls preload="none" poster="/img/modbus-room/tpctl.png" src="/videos/tpctl-room.mp4" width="100%" title="Modbus room demo in Mandarin with Chinese captions"></video>

[Download tpctl](https://github.com/ThingsPanel/thingspanel-mcp/releases/tag/v0.3.0) for your OS and CPU, verify SHA256SUMS, rename to `tpctl` (`tpctl.exe` on Windows) and put it on PATH. Run `chmod +x tpctl` on macOS and Linux. Install standalone MCP with `pipx install https://github.com/ThingsPanel/thingspanel-mcp/releases/download/v0.3.0/thingspanel_mcp-0.3.0-py3-none-any.whl`. The room bridge requires POSIX permissions.

The demo uses one simulated sensor and leaves the alarm disabled. The activation steps below require **tpctl 3.0.0 and standalone MCP 0.3.0**. Check `tpctl version` and `tpctl room --help`. If unavailable, use the [web console guide](../device-connectivity/modbus-room.md).

## Prepare the target

Install Modbus TCP 1.0.2 and authorize the exact private IP and port for the test tenant. Confirm the collector can reach it. This workflow reads one big-endian unsigned 16-bit register per point using FC03 every ten seconds. Multiply temperature at 140 and humidity at 450 by 0.1. Use pressure at 913 directly.

Supply TPCTL_BASE_URL and TPCTL_TOKEN for a tenant identity via a secure environment. Use the same origin for TPCTL_AUX_BASE_URL and provide a separate TPCTL_THINGSVIS_TOKEN. Use HTTPS remotely. Keep secrets out of project files and prompts.

## Deploy and verify

In a new private directory, run `tpctl room init > room-a.json`. Replace the sample values with the approved settings.

```json
{"project":"room-a","name":"Room A","host":"192.168.1.10","port":502,"unitId":1,"highTemperature":30}
```

Before the first deployment, optionally check approved recipients with `tpctl notifications group GROUP_ID` and add both notifyPolicyId and notifyRevision to the object. Omitting them disables notifications.

```bash
tpctl room plan --file room-a.json
# Proceed only after review
tpctl room apply --file room-a.json --confirm
tpctl room verify --file room-a.json
```

The plan is offline. Applying creates and publishes the model, connects the device, saves a disabled alarm and binds a dashboard. Preserve room-a.json.state.json alongside the configuration. Review observedAt for every point in both samples and check the dashboard. Reapplying an unchanged project should report an empty changes array.

## Check from MCP

Use standalone stdio on POSIX. Set the project directory to mode 0700 and both files to 0600. The JSON filename must match the project key. Set THINGSPANEL_ENABLE_ROOM=1, THINGSPANEL_TPCTL_PATH to the trusted executable and THINGSPANEL_ROOM_DIR to the directory, both absolute paths. Use the same origin for THINGSPANEL_ENCORE_BASE_URL, THINGSPANEL_COMMUNITY_BASE_URL and TPCTL_AUX_BASE_URL. Inject THINGSPANEL_TOKEN and TPCTL_THINGSVIS_TOKEN securely.

Call room_verify with `{"project":"room-a"}`. Use encore_device_readings for the returned deviceId and compare samples with matching timestamps. Use room_plan for room_apply. Preview room_arm and room_rollback separately. After approval, submit confirmed=true and the plan_hash for that action in the same session.

## Test an alarm and undo activation

Require single-device trigger_scope support. Do not activate legacy drafts.

```bash
tpctl room arm --file room-a.json
# Review the device, threshold and recipients first
tpctl room arm --file room-a.json --confirm
tpctl --gateway alarms list --policy RULE_ID --subject DEVICE_ID
tpctl room events --file room-a.json --episode EPISODE_ID
```

On an isolated simulator try 24 → 32 → 32 → 30 °C. Expect one alarm and recovery at 30 °C. A second sensor must neither trigger nor clear the episode. Check qualified and clear on the same episode. A disabled notification generated no message. A queued event still requires a receipt and inbox check.

```bash
tpctl room rollback --file room-a.json
# Confirm only after reviewing the preview
tpctl room rollback --file room-a.json --confirm
tpctl room rollback --file room-a.json
```

Expect rollback-noop on the final check. Rollback disables the rule this project activated. It keeps devices, history and dashboards. It cannot recall a message. Inspect remote state before retrying a version conflict, rollback_required or outcome_unknown.
