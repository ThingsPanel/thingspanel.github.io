---
sidebar_position: 2
---
# Docker方式安装

## 部署流程

```mermaid
flowchart LR
    classDef default fill:#f0f4f8,stroke:#d0d7de,stroke-width:2px,color:#24292f,rx:8,ry:8
    classDef primary fill:#e8f0fe,stroke:#4a8af4,stroke-width:2px,color:#1a73e8,rx:8,ry:8
    classDef optional fill:#fef1f1,stroke:#d73a49,stroke-width:2px,color:#cb2431,rx:8,ry:8

    A[环境准备] --> B[安装Docker]
    A --> C[安装Docker Compose]
    A --> D[安装Git]
    
    B & C & D --> E[拉取项目]
    E --> F[运行项目]
    F --> G[访问系统]
    
    H[系统端口]
    H --> I[8080/前端服务]
    H --> J[9999/后端API]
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

## 环境准备

:::tip

windows环境下请安装 `Docker Desktop`和 `git`。

:::

### 安装Docker

- **安装docker（centos）**

  ```bash
  dnf config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
  dnf install docker-ce docker-ce-cli containerd.io
  systemctl start docker.service
  systemctl enable docker.service
  ```

- **安装docker-compose**

:::tip
  如docker-compose的v2.9.0运行出错，可下载v2.10.0使用。
  如要使用docker-compose较新版本，请自行修改项目里的docker-compose.yml文件
:::

  ```bash
  curl -L "https://github.com/docker/compose/releases/download/v2.9.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  chmod +x /usr/local/bin/docker-compose
  ```

  如果下载太慢可替换

  ```bash
  curl -L "https://get.daocloud.io/docker/compose/releases/download/v2.9.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  chmod +x /usr/local/bin/docker-compose
  ```

- **如没有安装git**

  ```bash
  dnf install git -y
  ```

### 镜像加速方式安装

[Debian系统安装 Docker 操作手册](https://docs.qq.com/doc/DZVZtdXBPdFJxV05C)  
[CentOS系统安装 Docker 操作手册](https://docs.qq.com/doc/DZUlaZG50dG1RdHB0)  
[Ubuntu系统安装 Docker 操作手册](https://docs.qq.com/doc/DZW13a1FzeGxiQk5J)  
[AlmaLinux系统安装 Docker 操作手册](https://docs.qq.com/doc/DZWNWZU9LZUxwTWVs)  

## 开始安装

- **根据快速开始文档[快速开始](../quick_start/quick_start.md)进行安装**

- **登录**

  - 打开浏览器，输入**服务器ip:8080**
  - 系统管理员 super@super.cn / 123456
  - 租户管理员 tenant@tenant.cn / 123456

## 挂载说明

- **配置文件、日志以及其他差分文件**

  ```bash
  ./data
  ```

- **docker数据卷名**

  ```bash
  docker compose config --volumes
  ```

Mosquitto 数据卷为 `mosquitto_data`，挂载到 `/mosquitto/data`。

ThingsPanel 使用 Mosquitto。[官方 Compose 配置](https://github.com/ThingsPanel/thingspanel-installer/blob/main/docker-compose.yml)由 `broker-owner` 映射宿主机端口（默认 1883），`mosquitto` 与它共享网络。设备连接服务器地址和映射端口。在部署目录执行以下命令检查两个服务。

```bash
docker compose ps broker-owner mosquitto
docker compose logs --tail=100 broker-owner mosquitto
```


## 查看容器运行日志

```bash
docker logs -f containerID
```

## 端口说明

```bash
8080（前端服务端口）
9999（后端API端口）
1883（mqtt端口）
8883（mqtts端口）
5432（postgresql端口）
6379（redis端口）
8000（ThingsVis API，thingsvis-server）
3000（ThingsVis 编辑器，thingsvis-studio）
```

:::info ThingsVis 访问说明

Docker Compose 已内置 `thingsvis-server` 与 `thingsvis-studio`。日常使用浏览器访问 **8080** 即可，前端 Nginx 会将 `/main/`、`/thingsvis-api/` 代理到 ThingsVis 服务，无需对用户单独暴露 3000/8000 端口。运维调试时可直连上述端口。

:::

:::tip 设备对接

设备接入请参考
[`mqtt对接`](../device-connectivity/mqtt)

:::
