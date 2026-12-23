---
sidebar_position: 1
---

# Installation & Onboarding

## Introduction

This chapter aims to provide the simplest and fastest way to help you deploy ThingsPanel, whether you are using Windows, macOS, or any Linux distribution.

## Install ThingsPanel

Select your operating system at [ThingsPanel Installer](https://install.thingspanel.io/) and follow the instructions. Open `http://YOUR_SERVER_IP:8080`, sign in or register, then set the local administrator password.

### Verify MQTT

ThingsPanel uses Mosquitto. In the [official Compose deployment](https://github.com/ThingsPanel/thingspanel-installer/blob/main/docker-compose.yml), `broker-owner` publishes port 1883 and `mosquitto` shares its network. Devices connect to the host address and published port. Run these checks in the deployment directory:

```bash
docker compose ps broker-owner mosquitto
docker compose logs --tail=100 broker-owner mosquitto
```

### Managing Docker Compose Deployment

Common commands:

```bash
# Stop all services
docker compose stop

# Stop and remove all containers and networks
docker compose down

# Restart all services
docker compose restart
```

## Windows Standalone Installer

ThingsPanel provides a one-click installer for Windows users to simplify deployment.

### Get Installer

Download the latest Windows installer from [GitHub Releases](https://github.com/ThingsPanel/thingspanel-backend-community/releases).

### Installation Steps

1. Download the installer and double-click to run.
2. Follow the installation wizard prompts to complete installation.
3. After installation, the system will automatically open the browser and navigate to the ThingsPanel login page.

## Device Onboarding Guide

After successfully deploying ThingsPanel, follow these steps to quickly onboard a device and view data:

### Step 1: Add Device

1. Login to ThingsPanel.
2. Navigate to "Device Management".
3. Click "Add Device" and fill in device information.
4. Optionally bind a **Device Template**.

### Step 2: Get Connection Info

After adding a device, the system generates connection parameters, including:
- MQTT Server Address and Port
- ClientID
- Topic
- Username and Password (if applicable)

### Step 3: Push Data

Use an MQTT client tool or your physical device to push data using the parameters provided by the system.

Recommended MQTT Tools:
- https://mqttx.app/downloads
- https://mqttfx.jensd.de/index.php/download

### Step 4: View Data

In ThingsPanel, you can view device data via:
1. Real-time and Historical Data views in **Device Details**.
2. Visualization Charts in custom **Dashboards**.
3. Data Trend Analysis in Data Analysis tools.

## Onboard a Device in 15 Seconds

<video controls src="/videos/15s_add_device.mp4" title="15s Add Device" width="1000"></video>

## Troubleshooting

If you encounter issues during deployment or usage, try the following:

1. **Check Service Status**: Use `docker compose ps` to verify services are running.
2. **View Logs**: Use `docker compose logs <service_name>` to debug.
3. **Network Check**: Ensure firewalls are not blocking ports 8080 and 1883.
4. **Resource Check**: Ensure sufficient CPU, Memory, and Disk space.

## Support

- Community Support: QQ Group 371794256

## Best Practices

1. **Regular Backups**: Especially database and config in production.
2. **Security Hardening**: Change default passwords.
3. **Resource Monitoring**: Monitor CPU, Memory, Disk usage.
4. **Keep Updated**: Regularly update to the latest version for new features and security fixes.
