---
sidebar_position: 4
---

# Modbus TCP Direct

## Community Modbus plugin 1.0.2

This section requires matching Community frontend, backend, installation agent and plugin builds. Check the installed version under **Resource Center → Plugins → Device access**. Version 1.0.1 supports the gateway workflow.

[Server room monitoring tutorial](./modbus-room.md) · [Network access and proposed policy](../developer-guide/developing-plug-in/network-access.md)

### Choose the device type

| Communication | Device type | Per-device settings |
|---|---|---|
| The meter listens on a TCP port reachable from the plugin | Direct device | Private IPv4 address, port and unit ID |
| A DTU connects to the platform and sends a registration packet | Gateway and gateway subdevice | Registration packet on the gateway, parent gateway and unit ID on the child |

Select **Modbus TCP** in both workflows. Templates hold reusable register commands. Neither workflow requires MQTT topic mapping. Direct mode in this version supports read-only function code 03 (holding registers).

### Connect a meter directly

1. As a platform administrator, install or upgrade Modbus in the Resource Center and verify the plugin is enabled and healthy. The operator must provide a network route from the plugin to the device, authorize the tenant and target on the backend using `TP_MODBUS_DIRECT_ALLOWED_TENANTS` and `TP_MODBUS_DIRECT_ALLOWED_TARGETS` and list approved private IPv4 endpoints in `MODBUS_DIRECT_ALLOWED_TARGETS`. Separate entries with commas, for example `192.168.1.100:502,192.168.1.101:502`. Unlisted endpoints are excluded from polling.
2. In the tenant, open **Device access → Device templates → Create**, choose **Direct device → Modbus TCP** and enter the commands below. Group consecutive addresses with the same type in one row. Add another row for each separate range or interval.
3. Save the template. In **Device management**, create a device manually and select the template. Enter the IP address, port (typically 502) and unit ID (1 through 247). Reuse the template across meters with different endpoints.
4. Allow time for registration, authorization and the first poll. Check collection results on the creation screen, then open **Device details → Telemetry**. Verify timestamps advance even if the values stay constant.

| Function | Start | Quantity | Type | Identifiers | Interval (s) | Byte order |
|---|---:|---:|---|---|---:|---|
| 03 | 10 | 2 | uint16 | temperature,humidity | 10 | BIG |
| 03 | 90 | 1 | uint16 | pressure | 15 | BIG |

Enter zero-based wire addresses. If the manual labels the first holding register 40001, the wire address is typically 0. Confirm the convention in the device manual. Quantity counts 16-bit registers. One float32 needs two registers. Use unique identifiers.

### Keep gateway devices connected

Create separate Modbus TCP gateway and subdevice templates. Add polling commands to the subdevice template. Create the gateway with its DTU registration packet, then select that gateway and the unit ID when creating the subdevice. Check telemetry on the subdevice after the DTU connects.

New direct and subdevice templates use data activity to determine connectivity. The default timeout is three times the longest interval, clamped to 60–86400 seconds. Existing templates retain their settings.

---

## Legacy standalone Modbus TCP access service

The following screenshots, address merging, write controls and connection-tab settings apply to the legacy service only.


## 1. Functional Overview

ThingsPanel's Modbus TCP access service supports direct connection to industrial devices, automatically collecting data and reporting to the platform. Key features:

- **Visual Configuration**: Web interface to configure device parameters and data address tables.
- **Smart Polling**: Flexible data collection strategies and cycle configuration.
- **Device Control**: Supports writing to coils and registers for control.
- **Connection Management**: Automatic reconnection, connection pool management, status monitoring.

## 2. Quick Start

Prerequisite: Modbus TCP connectivity service is deployed and registered to the platform.

### 2.1 Prepare Device Information

Collect the following device information before configuration:

| Parameter | Description | Example |
|------|------|------|
| IP Address | Device IP Address | 192.168.1.100 |
| Port | Modbus TCP Port | 502 |
| Slave ID | Device SlaveID | 1 |
| Data Address | Register Address Range | 40001-40010 |

### 2.2 Create Device Template

![Create Device Template](modbus_image/modbus-tcp-01.png)

1. Go to **Device Connectivity** - **Device Templates**.
2. Select Access Type: Direct Device.
3. Select Modbus TCP (Direct), set Authentication Type to None.
4. Fill in Collection Interval, enable Address Merge Optimization if needed.
5. Configure Collection Parameters as follows:

| Config Data | Description | Example |
|--------|------|------|
| Data Point Name | Unique Identifier | temperature |
| Function Code | Modbus Function Code | 03 (Read Holding Registers) |
| Start Address | Register Address | 40001 |
| Data Type | Data Parsing Type | Float32 |
| Endianness | Big/Little Endian | Big Endian |
| Scaling Factor | Optional, Value Scaling | 0.1 |
| Unit | Optional | °C |

### 2.3 Create Device

![Create Device](modbus_image/modbus-tcp-02.png) 

1. Go to **Device Connectivity** - **Device Management** → **Add Device**.
2. Fill in device name, select device type: The device template created in the previous step.
3. Enter Device Details, select the Connection tab, fill in Device IP, Port, Slave ID, and Save.

```
Device IP: 192.168.1.100
Port: 502
Slave ID: 1
```

## 3. Data Address Table Configuration

### 3.1 Add Data Points

Click **Data Address Table** → **Add Data Point** to configure parameters:

| Config Item | Description | Example |
|--------|------|------|
| Data Point Name | Unique Identifier | temperature |
| Function Code | Modbus Function Code | 03 (Read Holding Register) |
| Start Address | Register Address | 40001 |
| Data Length | Register Quantity | 2 |
| Data Type | Data Parsing Type | Float32 |
| Endianness | Big/Little Endian | Big Endian |
| Scaling Factor | Value Scaling | 0.1 |

### 3.2 Supported Function Codes

| Function Code | Description | Address Range |
|--------|------|----------|
| 01/05 | Read/Write Coil Status | 00001-09999 |
| 02 | Read Discrete Input | 10001-19999 |
| 03/06 | Read/Write Holding Register | 40001-49999 |
| 04 | Read Input Register | 30001-39999 |

### 3.3 Data Types

| Type | Registers Occupied | Description |
|------|------------|------|
| Bool | 1 | Boolean |
| Int16 | 1 | 16-bit Signed Integer |
| UInt16 | 1 | 16-bit Unsigned Integer |
| Int32 | 2 | 32-bit Signed Integer |
| UInt32 | 2 | 32-bit Unsigned Integer |
| Float32 | 2 | 32-bit Float |
| Float64 | 4 | 64-bit Float |

## 4. Device Control

### 4.1 Supported Control Types

- **Coil Control**: Function Code 05 (Single Coil)
- **Register Control**: Function Code 06 (Single Register), 16 (Multiple Registers)

### 4.2 Control Operations

Real-time control can be performed from the platform by sending control commands using the configured data point names:

```json
{
  "temperature": 15.2,
  "switch": 1,
  "speed": 1200
}
```

Explanation:
- `temperature`: Set target temperature value
- `switch`: Control switch state (0=OFF, 1=ON)

## 5. Troubleshooting

### 5.1 Common Issues

| Issue | Possible Cause | Solution |
|------|----------|----------|
| Device Disconnected | Network unreachable, IP error | Check network, confirm device IP |
| Read Fail | Address error, unsupported function code | Check register address and function code |
| Data Abnormal | Data type error, endianness error | Confirm data type and endianness |
| Control Fail | Device read-only, permission denied | Check write permission and function code support |

### 5.2 Debugging Suggestions

1. **Step-by-step**: Configure a few data points first, then add more.
2. **Tools**: Use Modbus tools to verify communication.
3. **Logs**: Check system logs for detailed errors.
4. **Network**: Use ping to test connectivity.

## 6. Performance Optimization

### 6.1 Address Merge Optimization

Enable address merge optimization to improve efficiency:
- **Continuous Addresses**: System automatically merges continuous register addresses.
- **Reduce Requests**: Reduces Modbus request count, improving response speed.
- **Suggestion**: Configure related data points in continuous address ranges.

### 6.2 Collection Cycle Setting

Set appropriate collection cycles:
- **High Frequency**: Important parameters (1-5s).
- **Normal**: General parameters (10-30s).
- **Status**: Slowly changing parameters (60s+).

## References

[ThingsPanel Modbus TCP Direct Access [Video]](https://www.bilibili.com/video/BV1gJnAzfEk2/?spm_id_from=333.1387.homepage.video_card.click)