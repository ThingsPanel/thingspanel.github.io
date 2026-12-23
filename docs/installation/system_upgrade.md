---
sidebar_position: 8
---

# System Upgrade Guide

## Version Compatibility

:::caution Important
Direct upgrade from ThingsPanel v0.5.4 to v1.0.0 is **NOT** supported. A fresh deployment is required.
:::

## Docker Deployment Upgrade Guide

### Pre-upgrade Preparation

1.  **Data Backup**
    *   Backup Database
    *   Backup Configuration Files
    *   Backup Custom Plugins and Extensions

2.  **Environment Check**
    *   Confirm sufficient system resources
    *   Verify storage space
    *   Check status of existing services

### Upgrade Methods

You can choose one of the following two upgrade methods:

*   **Partial Container Upgrade** (Update specific services only)
*   **Full System Upgrade** (Update all components)

### Upgrade a single service

Set the target image tag in the deployment directory. This example updates the backend. For MQTT, use the paired upgrade below.

```bash
docker compose pull backend
docker compose up -d backend
docker compose ps backend
```

### MQTT service upgrade

ThingsPanel uses Mosquitto. In the [official Compose deployment](https://github.com/ThingsPanel/thingspanel-installer/blob/main/docker-compose.yml), `broker-owner` publishes port 1883 and `mosquitto` shares its network. Devices connect to the host address and published port. Run these checks in the deployment directory:

```bash
docker compose ps broker-owner mosquitto
docker compose logs --tail=100 broker-owner mosquitto
```

Keep `mosquitto_data` during upgrades. Update both broker services together using the same release.

```bash
# Update Compose and .env for the target release, preserving credentials
docker compose pull broker-owner mosquitto
docker compose up -d --force-recreate broker-owner mosquitto
docker compose ps broker-owner mosquitto
```

### Full System Upgrade Process

1.  **Preparation**
    *   Compare the new and old `docker-compose.yml` files to confirm services needing updates.
    *   Update source code to the target version.

    ```bash
    git pull
    ```

2.  **Stop Existing Services**

    ```bash
    docker-compose down
    ```

3.  **Start New Version**

    ```bash
    docker-compose -f docker-compose.yml up -d
    ```

### Configuration Updates

To modify configurations in volumes:

1.  Find Volume Location

    ```bash
    # List all volumes
    docker volume ls

    # Inspect specific volume
    docker volume inspect <VolumeName>
    ```

2.  Modify Configuration
    *   Directly edit the config files in the volume directory.
    *   Note: Applications generally prioritize configurations from Environment Variables.

:::info Precautions

1.  Always backup important data before upgrading.
2.  It is recommended to test the upgrade in a staging environment first.
3.  Preserve custom configurations during the upgrade.
4.  Rollback to the backup version if issues occur.
:::

## Source Code Deployment Upgrade

For source code deployment environments:

1.  Update Source Code

    ```bash
    git pull origin <target-version>
    ```

2.  Recompile

3.  Restart Services
