# Network access for active polling plugins

This guide separates the deployed Modbus 1.0.2 behavior from a proposed shared policy for future plugins. **Subnet rules are a design proposal. Version 1.0.2 accepts individual endpoints only.**

## Current behavior

The Resource Center renders configuration fields declared by each plugin. Modbus 1.0.2 does not expose subnet rules in that form. Direct polling is disabled by default. Operations must configure the following values.

| Component | Required setting |
| --- | --- |
| Installer | `TP_MODBUS_DIRECT_ALLOWED_TARGETS` contains comma-separated private IP and port pairs. The installer passes this to the plugin as `MODBUS_DIRECT_ALLOWED_TARGETS`. |
| Community backend | Device projection and configuration refresh check both `TP_MODBUS_DIRECT_ALLOWED_TENANTS` and `TP_MODBUS_DIRECT_ALLOWED_TARGETS`. |
| Polling plugin | Each polling task checks the private IP and exact port. Inbound gateway connections use a separate workflow. |

An approved tenant can add another unit ID at `192.168.10.20:502` if that endpoint is already allowed. Changing the address or port requires approval. Update the backend environment and reapply the plugin settings. Verify both new readings and revocation of removed targets.

**Tenant isolation.** The tenant and target lists are independent. They cannot reserve different targets for different tenants in one installation. Use separate network and deployment boundaries where that distinction is required.

## Proposed shared policy

Operations defines the maximum reachable network and protected internal destinations. A platform administrator grants narrower access per plugin installation and tenant. Template authors supply the protocol, polling commands, units and scaling. Tenants enter the actual device connection parameters.

Resource packages cannot grant access. The plugin declares its policy version, transports and suggested ports. Suggested ports require explicit approval. Older plugins retain their exact targets. Never expand a single address into a subnet during upgrade.

| Tenant | Transport | Destination | Ports |
| --- | --- | --- | --- |
| A | TCP | 192.168.10.0/24 | 502 |
| A | TCP | 192.168.20.0/24 | 502, 1502 |
| B | TCP | 10.20.1.8/32 | 502 |

For each installation a single rule must match every field. Tenant A may access `192.168.10.50:502` but cannot use port 1502 on that address. Tenant B may access only its own listed endpoint.

1. Disable active connections by default. Validate CIDR, transport and ports from 1 to 65535. Reject destinations outside the deployment boundary. Protected services remain excluded even inside an allowed subnet.
2. Derive the tenant from the authenticated request. Apply the same checks on create and edit. Avoid revealing another tenant’s policy in error messages.
3. Deliver a versioned policy to the correct installation. Mark it active only after acknowledgment. Validate when issuing the device list and again before connecting. Retain network-level egress controls.
4. On revocation, stop the affected tasks and close existing connections. Missing or expired policies must stop active polling. Record the actor, affected scope, policy version and enforcement result.

## Acceptance tests for a future implementation

- Add two meters in an approved subnet without environmental changes or a service restart.
- Test boundaries between hosts, ports, networks, tenants and plugin instances. Test direct API calls as well as UI requests.
- Verify that templates cannot import access grants.
- Revoke one meter during polling. Confirm its connection closes and its telemetry stops advancing. Other authorized devices must continue polling.
- Simulate delivery failure, an offline agent, restart, upgrade and rollback. Confirm the UI shows the actual state and that permissions do not expand.
- Run through the real installation agent, a direct device and an existing gateway. Compare timestamps across at least two reads.

## Implementation references

- [Resource Center form](https://github.com/ThingsPanel/thingspanel-frontend-community/blob/fe0b272483a53750f442d71352b072cb5ff0f672/src/views/apply/plugin/InstallPlugins.vue)

- [Installer manifest](https://github.com/ThingsPanel/thingspanel-installer/blob/cd64b910f2b0022ebf50f14f485e90b84696b070/packaging/modbus-managed.json)

- [Community backend](https://github.com/ThingsPanel/thingspanel-backend-community/blob/0b91e3819d4a43867d114e59a6fcd691169d08f8/internal/service/native_modbus_projection.go)

- [Modbus plugin](https://github.com/ThingsPanel/modbus-protocol-plugin/blob/bb44b586458e755c8c37f1f8c335a4c7bde02737/services/direct.go)
