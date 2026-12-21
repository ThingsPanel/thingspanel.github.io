---
sidebar_position: 3
title: Node-RED
---

# Send a high-temperature notification with Node-RED

Connect a thermometer to Notification Center. At 35°C, the flow displays the reading. At 36°C, it also submits a message through a notification policy.

## Install and open the editor

1. On a host prepared with the [0.1.4 managed release](https://github.com/ThingsPanel/thingspanel-node-red/releases/tag/v0.1.4), use the tenant administrator account. The operator sets up the installation agent, Docker Compose, the native automation bridge and HTTPS with WebSocket forwarding once per host.
2. Sign in directly as the designated tenant administrator. In the [plugin marketplace](https://r.thingspanel.cn/marketplace/plugins), select **Application integration → Node-RED → View details → Install on your platform**. Verify your ThingsPanel address and open the platform.
3. Click **Install Node-RED** in the **Local management** dialog. If it does not open automatically, click **Manage Node-RED** in the **Resource Center** header. This button requires management permission. Once enabled, open **Automation → Node-RED**. The embedded managed editor signs you in automatically. External instances may require a separate login.

Editors can execute code. Restrict access to trusted administrators and use a separate instance per tenant. Disabling a managed instance interrupts flows. Uninstalling retains flows and settings.

## Prepare the test device and notification policy

- Choose a test thermometer that the instance can read. This example uses a numeric Celsius field named `temperature`.
- In Notification Center, use an existing direct policy or create a test policy for this tenant. Choose a channel, recipients and a **Direct notification** (`direct`) template. Click **Save and publish**, verify that the policy is enabled. Node-RED uses source type `automation`, which is incompatible with alarm templates.
- Managed installations create a dedicated API key automatically. The agent and backend share the same `TP_API_KEY_FILE`. Existing policy restrictions remain in effect. Upgrades preserve deployed flows and the existing key. Deploy pending edits before upgrading.
- Start with an isolated test channel. A live channel can contact recipients on every matching report.

## Build a flow from scratch

Click **+** above the canvas and name the new flow **High temperature**. Drag in these nodes, double-click each one to configure it and click **Done**. The ThingsPanel palette currently uses Chinese labels.

| Node | Settings |
| --- | --- |
| ThingsPanel → 设备上报 (device reports) | Select the managed connection, load devices from the deployed connection and select the test thermometer. |
| switch | Choose property type `msg`, enter `payload.temperature`, select `>` and set the comparison value to the number `35`. |
| template | Write to `msg.payload` using the Mustache template below. Output a plain string. |
| ThingsPanel → 通知中心 (Notification Center) | Use the managed connection and choose a published direct policy. A single available policy is selected automatically. Confirm its recipients and enter **High temperature alert**. |
| debug | Add three nodes displaying `msg.payload`. Name them **Reading**, **Accepted** and **Errors**. |

Paste this into the template node.

```text
The thermometer reported {{payload.temperature}}°C, above the 35°C limit.
```

Wire **设备上报 → switch → template → 通知中心**. Add a second wire from 设备上报 to **Reading**. Connect the top output of 通知中心 to **Accepted** and its bottom output to **Errors**. Click **Deploy** and open the Debug sidebar.

## Check the results

Report 35°C and then 36°C. Both values should appear in **Reading**, but only the second should produce an acceptance result. If the device uses a different field, inspect **Reading** and adjust the paths in both switch and template.

- `accepted` means ThingsPanel accepted the request. Check the policy, subject, time and channel receipt in Notification Center to verify delivery.
- `invalid_input` indicates a configuration or input error. Check the connection, policy ID, subject (up to 120 characters) and plain-text body (1 to 2,000 characters).
- `unknown` means acceptance is uncertain. Keep the `eventId`, check notification records first and verify policy authorization, application credentials and connectivity before retrying.

This flow evaluates every report. An initial snapshot or a reconnect can trigger it, as can repeated high readings. For a single alert per threshold crossing, add state tracking and a recovery condition. Disable the test flow and deploy again when finished.

For more examples, see the [ThingsPanel node package](https://github.com/ThingsPanel/node-red-contrib-thingspanel).
