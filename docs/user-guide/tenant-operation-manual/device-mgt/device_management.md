---
sidebar_position: 1
---

# Device Management

:::info Permission scope
The Community Edition is single-tenant and does not provide tenant-level user management or per-user device assignment. In the Enterprise Edition, roles control page and feature permissions, while user bindings on device details control device data scope. Both layers must allow the operation.
:::

## 1. Description
- Perform functions like adding, editing, deleting, and searching used devices. Configure attributes like groups and tags. Manage telemetry, attribute setting, event reporting, command sending, automation, and alarms for devices.

## 2. Operations

### 2.1 Add Device

- Click Add to choose between Manual Add and Add by Number (Batch/Provisioning).

![Add Device](./images/image38.png)

- Manual Add requires entering device name and configuration.

![Manual Add](./images/image39.png)

- Add by Number allows adding devices via Device Number generated in Product Management.

![Add by Number](./images/image40.png)

### 2.2 Telemetry

- Telemetry data reported by devices is displayed here. Supports simulated data reporting and control command sending, interacting with devices via key-value pairs.

![Telemetry](./images/image41.png)

- Simulated data reporting supports reporting custom data for function checking.

![Simulate Data](./images/image42.jpg)

- Command sending allows sending different instructions to control the device and viewing the success/failure status.

![Command Sending](./images/image43.png)

### 2.3 Connection

- View connection info like Username, Password, ClientID, and Topic for data reporting.

![Connection](./images/image44.png)

### 2.4 Information

- View device address/location information.

![Information](./images/image45.png)

### 2.5 Attributes

- Some fields reported by devices that don't need to be stored as telemetry can be presented as properties. Define meanings for each field and send attribute control to devices.

![Attributes](./images/image46.png)

### 2.6 Events (Reporting)

- Display events reported by the device, and view event status and error reasons.

![Events](./images/image47.png)

### 2.7 Commands (Sending)

- Control devices by sending commands in custom ways (HTTP, etc.), and view command status and error reasons.

![Commands](./images/image48.png)

### 2.8 Automation

- Configure operations like triggering alarms or controlling other devices when specific conditions are met. See Automation - Scene Linkage for details.

- If the associated template has scene linkages, they are automatically inherited. Devices can also establish their own scene linkage configurations.

![Automation](./images/image49.png)

### 2.9 Alarm

- Add alarm rules to send alarms when device triggers conditions. Supports single device and same-type device alarms.

- Alarms configured in the template are automatically synchronized to the device. Devices can also add custom alarm configurations.

![Alarm](./images/image50.png)

### 2.10 Settings

- Set device template, group, online/offline status, etc.

![Settings](./images/image51.png)

### 2.11 Diagnosis

- Device Connection Diagnosis provides visualized device communication health monitoring, allowing developers to know device status in real-time.

- **Statistical Indicators**: Sustained monitoring of success rates for Uplink, Downlink, and Storage.
- **Failure Record Tracking**: Automatically saves recent failure records including Time, Direction, Stage, and Error Description.

![Device Diagnosis](/img/devices/diagnosis/diagnosis_panel.png)

### 2.12 User Authorization in Device Details

In the Enterprise Edition, go to **Device Management → Device Details → Users** to associate users and set device permissions.

1. Associate a user with the target device.
2. Set the device permission to **Manage (including read)** so the user can read and manage the device.
3. If the user is not associated with other devices, those devices do not appear in Device Management.

Role permissions determine whether the user can access a page or feature. The user binding on device details determines which devices the user can see and operate.

![User authorization in device details](./images/device-detail-management-isolation-20260919.png)

See [Algorithm Center](./algorithm-center.md) for template inheritance, device overrides and run logs.
