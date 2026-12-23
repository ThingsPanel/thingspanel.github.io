---
sidebar_position: 8
---

# 系统升级指南

## 版本兼容性说明

:::caution 重要提示
ThingsPanel 从 0.5.4 版本升级到 1.0.0 版本是不支持直接升级的，需要重新部署。
:::

## Docker 部署版本升级指南

:::caution 重要提示
也可选择使用云服务快照进行备份
:::

### 升级前准备

1. **数据备份**

```bash
# 1. 创建备份目录
BACKUP_DIR="/data/backups/thingspanel/20260305"
mkdir -p "$BACKUP_DIR"

# 2. 备份数据库（注意替换为实际容器名称）
docker exec thingspanel-docker-postgres-1 \
  pg_dump -U postgres -d ThingsPanel \
  -F c -Z 6 \
  --no-tablespaces \
  > "$BACKUP_DIR/ThingsPanel.dump"

# 验证备份结果：ls -lh "$BACKUP_DIR/ThingsPanel.dump" 确认文件大小非零即可

# 3. 备份后端卷（configs 和 files）
# 如果前端修改过配置文件，也需要一并备份
docker cp thingspanel-docker-backend-1:/go/src/app/configs "$BACKUP_DIR/configs"
docker cp thingspanel-docker-backend-1:/go/src/app/files   "$BACKUP_DIR/files"
```

2. **环境检查**
   - 确认系统资源充足
   - 验证存储空间
   - 检查现有服务状态

### 单独升级普通服务

在部署目录将镜像标签更新到目标版本。以下以后端为例，MQTT 服务请按下一节成对升级。

```bash
docker compose pull backend
docker compose up -d backend
docker compose ps backend
```

### MQTT 服务升级流程

ThingsPanel 使用 Mosquitto。[官方 Compose 配置](https://github.com/ThingsPanel/thingspanel-installer/blob/main/docker-compose.yml)由 `broker-owner` 映射宿主机端口（默认 1883），`mosquitto` 与它共享网络。设备连接服务器地址和映射端口。在部署目录执行以下命令检查两个服务。

```bash
docker compose ps broker-owner mosquitto
docker compose logs --tail=100 broker-owner mosquitto
```

升级时保留 `mosquitto_data` 数据卷。两个 MQTT 服务应使用同一发行版本，一起更新。

```bash
# 先将 Compose 文件和 .env 更新到目标版本，保留已有凭据
docker compose pull broker-owner mosquitto
docker compose up -d --force-recreate broker-owner mosquitto
docker compose ps broker-owner mosquitto
```

### 配置更新

如需修改卷中的配置：

1. 查找卷位置

```bash
# 列出所有卷
docker volume ls

# 查看特定卷的详细信息
docker volume inspect <卷名>
```

2. 修改配置
   - 直接编辑卷目录下的配置文件
   - 注意：应用程序会优先使用环境变量中的配置

:::info 注意事项

1. 升级前务必备份所有重要数据
2. 建议在测试环境先进行升级测试
3. 升级过程中注意保留自定义配置
4. 如遇问题，可回退到备份版本
:::

## 源码部署版本升级

对于源码部署的环境：

1. 更新源码

```bash
git pull origin <target-version>
```

2. 重新编译

3. 重启服务
