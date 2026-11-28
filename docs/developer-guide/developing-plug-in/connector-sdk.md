---
sidebar_position: 4
---

# ThingsPanel Device Connector Development Guide

A connector links a device protocol or third-party API to ThingsPanel. New projects use the [Go SDK v1.1.0](https://github.com/ThingsPanel/device-connector-sdk-go/tree/v1.1.0). The [Home Assistant v1.0.0 source](https://github.com/ThingsPanel/thingspanel-device-connector-homeassistant/tree/0b3240e060def50e124495f478a79ea9d1809ab0) is the reference for service connector deployment and tenant configuration.

## Choose a template

| Access pattern | Use when | Connector Kit template |
| --- | --- | --- |
| Protocol | A device communicates directly with the connector | `templates/protocol-go`, TCP framing and a device simulator |
| Third-party service | The connector calls an API using tenant credentials | `templates/service-go`, access point, discovery, reconciliation and a mock service |

Download [Connector Kit v0.1.0-rc.3 (`.tar.gz`)](https://github.com/ThingsPanel/thingspanel-connector-kit/releases/download/v0.1.0-rc.3/thingspanel-connector-kit-v0.1.0-rc.3.tar.gz) and its [SHA-256 checksum](https://github.com/ThingsPanel/thingspanel-connector-kit/releases/download/v0.1.0-rc.3/thingspanel-connector-kit-v0.1.0-rc.3.tar.gz.sha256). This release candidate includes two standalone Go templates and an AI Skill. See the [migration note](./customProtocol.md) for the legacy SDK.

## Develop with the AI Skill

Copy the full template directory. Add `skills/thingspanel-connector-dev` from the Kit to your AI tool and provide vendor specifications, samples and the target platform version. Trace field names, units, IDs, timestamps and command semantics to the supplied evidence. Mark unknowns for confirmation.

Telemetry is time-series data, attributes describe device properties, events describe occurrences, and commands request actions. Implement only the SDK capabilities needed. Use `FormConfigProvider` for distinct forms, `DeviceLister` for discovery, and `NotificationHandler` to trigger service binding reconciliation through the managed platform identity.

## Run locally

Run `go test ./...` and follow the template README to start the connector and simulator. Check `/health`, forms and mapped values. Send protocol frames for a bound device or discover and bind devices from the mock service. Platform API calls use the managed runtime identity. MQTT telemetry uses device credentials.

## Install automatically

Build a registry image for the target architectures. Submit the plugin ID, version, image digest, health path and network requirements to the platform catalog maintainer for signing and distribution to the installer Agent.

A target-platform super administrator installs the plugin from Application Management → Plugin Management → Plugin Installation. Check its version and health, then configure the access point as a tenant and verify device telemetry. For connectors with downlink support, verify both the command acknowledgement and the resulting device state.

## Publish to the Resource Center

Use the [Home Assistant listing](https://r.thingspanel.cn/marketplace/plugins/homeassistant) as a reference. Provide the maintainer with the plugin ID, version, icon, supported platforms, installation and configuration instructions, and acceptance results. The listing, redirect target, platform installation page and signed catalog must use the same ID. The current redirect accepts the parameterized Home Assistant destination. Additional connectors require a Resource Center routing change. The Kit includes the full release checklist.
