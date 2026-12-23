---
sidebar_position: 2
---
# Docker Installation

## Deployment Flow

```mermaid
flowchart LR
    classDef default fill:#f0f4f8,stroke:#d0d7de,stroke-width:2px,color:#24292f,rx:8,ry:8
    classDef primary fill:#e8f0fe,stroke:#4a8af4,stroke-width:2px,color:#1a73e8,rx:8,ry:8
    classDef optional fill:#fef1f1,stroke:#d73a49,stroke-width:2px,color:#cb2431,rx:8,ry:8

    A[Environment Prep] --> B[Install Docker]
    A --> C[Install Docker Compose]
    A --> D[Install Git]
    
    B & C & D --> E[Pull Project]
    E --> F[Run Project]
    F --> G[Access System]
    
    H[System Ports]
    H --> I[8080/Frontend]
    H --> J[9999/Backend]
    H --> K[1883/MQTT]
    H --> L[8883/MQTTS]
    H --> M[5432/PostgreSQL]
    H --> N[6379/Redis]
    H --> O[8000/ThingsVis API]
    H --> P[3000/ThingsVis Studio]
    
    style A fill:#e8f0fe,stroke:#4a8af4,color:#1a73e8
    style G fill:#e8f0fe,stroke:#4a8af4,color:#1a73e8
    style H fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style I fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style J fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style K fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style L fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style M fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style N fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style O fill:#fef1f1,stroke:#d73a49,color:#cb2431
    style P fill:#fef1f1,stroke:#d73a49,color:#cb2431

```

## Environment Preparation

:::tip

For Windows environments, please install `Docker Desktop` and `git`.

:::

### Install Docker

- **Install Docker (CentOS)**

  ```bash
  dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
  dnf install docker-ce docker-ce-cli containerd.io
  systemctl start docker.service
  systemctl enable docker.service
  ```

- **Install Docker Compose**

:::tip
  If Docker Compose v2.9.0 fails to run, you can download v2.10.0.
  If you want to use a newer version of Docker Compose, please modify the `docker-compose.yml` file in the project accordingly.
:::

  ```bash
  curl -L "https://github.com/docker/compose/releases/download/v2.9.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  chmod +x /usr/local/bin/docker-compose
  ```

  Alternative download link if the above is slow:

  ```bash
  curl -L "https://get.daocloud.io/docker/compose/releases/download/v2.9.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  chmod +x /usr/local/bin/docker-compose
  ```

- **If Git is not installed**

  ```bash
  dnf install git -y
  ```

### Installation with Mirror Acceleration

[Debian System Installation Guide](https://docs.qq.com/doc/DZVZtdXBPdFJxV05C)  
[CentOS System Installation Guide](https://docs.qq.com/doc/DZUlaZG50dG1RdHB0)  
[Ubuntu System Installation Guide](https://docs.qq.com/doc/DZW13a1FzeGxiQk5J)  
[AlmaLinux System Installation Guide](https://docs.qq.com/doc/DZWNWZU9LZUxwTWVs)  

## Start Installation

- **Install according to the Quick Start documentation[Quick Start](../quick_start/quick_start.md)**

- **Login**

  - Open browser and enter **ServerIP:8080**
  - System Admin: super@super.cn / 123456
  - Tenant Admin: tenant@tenant.cn / 123456

## Volume Mapping

- **Configuration, Logs, and other diff files**

  ```bash
  ./data
  ```

- **Docker Volume Names**

  ```bash
  docker compose config --volumes
  ```

Mosquitto stores data in `mosquitto_data` mounted at `/mosquitto/data`.

ThingsPanel uses Mosquitto. In the [official Compose deployment](https://github.com/ThingsPanel/thingspanel-installer/blob/main/docker-compose.yml), `broker-owner` publishes port 1883 and `mosquitto` shares its network. Devices connect to the host address and published port. Run these checks in the deployment directory:

```bash
docker compose ps broker-owner mosquitto
docker compose logs --tail=100 broker-owner mosquitto
```


## View Container Logs

```bash
docker logs -f containerID
```

## Port Description

```bash
8080 (Frontend Service)
9999 (Backend API)
1883 (MQTT)
8883 (MQTTS)
5432 (PostgreSQL)
6379 (Redis)
8000 (ThingsVis API, thingsvis-server)
3000 (ThingsVis Studio, thingsvis-studio)
```

:::info ThingsVis Access

Docker Compose includes `thingsvis-server` and `thingsvis-studio`. End users only need port **8080** — the frontend Nginx proxies `/main/` and `/thingsvis-api/` to ThingsVis. Ports 3000/8000 are for ops and debugging.

:::

:::tip Device Connection

For device connection instructions, please refer to:
[`MQTT Connection`](../device-connectivity/mqtt)

:::
