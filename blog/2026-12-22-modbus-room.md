---
slug: modbus-room
title: Build a server room dashboard with three Modbus TCP settings
description: Reuse a device template and a dashboard to monitor temperature, humidity and pressure. Watch the 72-second walkthrough.
image: /img/modbus-room/room.png
authors: [{name: ThingsPanel}]
tags: [ThingsPanel, Modbus TCP]
---

Installing the same sensor in a second server room? You can reuse the register map, scaling rules and charts from the first room. Once an administrator installs the plugin and authorizes the device endpoint, enter the **IP address, TCP port and unit ID** to start collecting readings.

<!-- truncate -->

![Dashboard showing 24 °C, 55% relative humidity and 1013 hPa](/img/modbus-room/room.png)

## Watch the 72-second walkthrough

<video controls preload="none" poster="/img/modbus-room/room.png" src="/videos/modbus-room.mp4" width="100%" title="Setting up a Modbus TCP room sensor in ThingsPanel"></video>

The recording is in Mandarin. Skip to **00:34** for device settings or **00:52** to see how the dashboard finds the device.

## Get the plugin and two templates from Resource Center

1. Ask your platform administrator to install and enable **Modbus**. Version 1.0.2 requires approval for the tenant and target IP and port. The platform can poll a reachable Modbus TCP instrument directly.
2. Download the **机房环境仪 Modbus TCP** device template. Check the register addresses and scaling against your instrument manual. For instance, the template converts a raw temperature of 240 to 24 °C.
3. Download **机房环境监测 · Modbus TCP**. The dashboard template includes three live readings and a temperature chart with their data bindings.

## Connect the instrument

Create a device using the downloaded template. Enter the instrument’s IP address, TCP port and unit ID. The simulator uses port 1502 and unit ID 1. Many instruments listen on port 502.

![Connection settings in the new device form](/img/modbus-room/parameters.png)

Check the first telemetry readings against the instrument. Open your local dashboard templates and create a dashboard. ThingsPanel selects a single matching device automatically. If several devices match, select the one for your room.

![A matching device selected for the dashboard](/img/modbus-room/bind.png)

## Verify a flat temperature trace

Our simulator held the temperature at 24 °C. The timestamps on all three readings advanced from **12:57:21** to **12:57:31**. Checking the ten-second interval helped us confirm polling continued even while the chart was flat.

[See the register table, scaling rules and deployment requirements](/docs/device-connectivity/modbus-room)
