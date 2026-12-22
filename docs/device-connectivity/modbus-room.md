---
sidebar_position: 4.1
sidebar_label: Server room monitoring
description: Install the Modbus TCP plugin and two reusable templates, then connect a compatible room sensor with three connection settings.
---

# Monitor a server room with three connection settings

Is the room cooling down after the air conditioner starts? A temperature card tells you how warm it is now. A trend chart tells you what happened over the past hour. This example connects both to a single instrument.

![Room dashboard showing 24 °C, 55% relative humidity and 1013 hPa](/img/modbus-room/room.png)

This recording uses a Modbus TCP simulator. Once an administrator has approved the target and installed the plugin, a tenant can connect an instrument with the same register layout by entering its **IP address, TCP port and unit ID**. The templates supply the model, polling commands, scaling and dashboard layout.

<video controls preload="none" poster="/img/modbus-room/room.png" src="/videos/modbus-room.mp4" width="100%" title="Setting up a Modbus TCP room sensor in ThingsPanel"></video>

<a href="/videos/modbus-room.mp4" download>Download the 72-second demo in Mandarin with Chinese captions</a>. Installation starts at 00:05, templates at 00:15, connection settings at 00:34 and dashboard creation at 00:52.

## Check the register layout

The example uses the TP-ENV-TCP-03 layout. The plugin reads one unsigned 16-bit holding register per command every ten seconds using function code 03. Check the instrument manual before using these settings.

| Signal | Start address | Raw value | Displayed value |
| --- | ---: | ---: | ---: |
| Temperature | 140 | 240 | 24 °C |
| Relative humidity | 450 | 550 | 55% |
| Atmospheric pressure | 913 | 1013 | 1013 hPa |

Different models may use different registers or scaling. Adjust the polling table once for each instrument model before reusing it.

## Install the plugin and download the templates

Use a Community build that includes [template import](https://github.com/ThingsPanel/thingspanel-frontend-community/pull/446), [dashboard matching](https://github.com/ThingsPanel/thingspanel-backend-community/pull/305) and the matching projection worker. As platform administrator, open **Resource Center → Plugins → Device access**, install Modbus 1.0.2 and confirm that its health check passes. The plugin must be able to reach the instrument on the private network. Version 1.0.2 requires approval for the tenant and exact IP and port. A new unit ID at the same approved endpoint requires no additional network rule. See [Modbus TCP Direct](./modbus-tcp-direct.md).

![Enabled plugin with a successful health check](/img/modbus-room/plugin.png)

Sign in to the Resource Center as a tenant. Use the following catalog names to find the two version 1.0.0 resources.

1. In **Device templates**, install **机房环境仪 Modbus TCP**. This imports the model and register configuration.
2. In **Dashboard templates**, download **机房环境监测 · Modbus TCP**. The dashboard contains three live values and a temperature trend.

## Connect the instrument

Open **Device management**, add a device manually and select the downloaded local template. The device name is filled in automatically. Give each instrument a distinct location name if you have several.

![Example sensor address, port and unit ID](/img/modbus-room/parameters.png)

The simulator uses IP address `192.168.163.22`, TCP port `1502` and unit ID `1`. Substitute the values configured on your instrument. Port 502 is common. Create the device and wait for the first readings. Check the values against the instrument display.

## Create and verify the dashboard

In **Resource Center → Dashboard templates → Local**, create a dashboard from the downloaded template. A single compatible device is selected automatically. If there are several, choose the correct instrument.

![A single compatible device selected in the dashboard dialog](/img/modbus-room/bind.png)

Our test tenant had another instrument with identical register settings. The imported template matched the newly created device. The three cards and history chart used its readings.

A flat line can indicate constant temperature. In this run, the value stayed at 24 °C while all three timestamps advanced from 12:57:21 to 12:57:31. Checking timestamps in the telemetry tab confirms that polling is still active.

For automated deployment, verification and alarm recovery, see [CLI and MCP room monitoring](../developer-guide/cli-mcp-room.md).
