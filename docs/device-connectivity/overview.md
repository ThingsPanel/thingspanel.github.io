---
sidebar_position: 1
---

# Device Connectivity Overview

## Device Connectivity Goals

Start with one device. Identify where its readings come from, choose a connection method, then confirm the values and timestamps in **Device Details** before adding more devices.

## Four Ways to Connect Devices in ThingsPanel

| Method | When to use it | How to start |
| --- | --- | --- |
| Add manually | A few devices connect directly to ThingsPanel | Enter a device name, select a compatible template and configure the connection on the device. |
| Batch import | Many devices share a configuration | Download the import template, fill in one row per device and import the file. Check the results for rejected rows. |
| Add by ID | The devices are already registered under a product | Enter the registered ID or scan the device code on mobile to bind it. |
| Third-party integration | A gateway, app or external platform already manages the devices | Configure an access point, discover the devices and bind the ones you need. |

## Supported Protocols

Use the [Protocol directory](./protocols.mdx) to find a setup guide by industry or use case. Check the device manual for the exact protocol version and interface. For example, a Modbus TCP device uses a network address and port, while a Modbus RTU device typically needs a serial port, baud rate and parity setting.

## Check incoming data

1. Compare a reading in **Device Details** with the source. Check the unit and decimal places.
2. Wait for the next report and confirm the timestamp advances. For event-driven devices, check again after an event occurs.
3. If the device is online but no values appear, check the field mapping in the template and the incoming messages before importing more devices.
