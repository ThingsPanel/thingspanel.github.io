---
sidebar_position: 22
sidebar_label: CLI 与 MCP 机房实战
description: 让 AI 接入 Modbus TCP 环境仪，检查遥测是否更新，安全启用高温告警并验证恢复和回滚。
---

# 用 CLI 和 MCP 搭建机房监测

给下一间机房接入同款仪表时，可以复用部署步骤。每间机房单独保存配置和状态，验收时先核对大屏绑定的设备编号，再确认数据仍在更新。

本教程用 tpctl 连续读取两轮温度、湿度和气压，再让 MCP 客户端核对同一台设备。最后只给这台设备启用高温告警。

<video controls preload="none" poster="/img/modbus-room/tpctl.png" src="/videos/tpctl-room.mp4" width="100%" title="CLI 与 MCP 接入模拟机房环境仪"></video>

从[正式版下载页](https://github.com/ThingsPanel/thingspanel-mcp/releases/tag/v0.3.0)选择系统和架构，核对 SHA256SUMS，将程序改名为 `tpctl`（Windows 用 `tpctl.exe`）并放入 PATH。macOS 和 Linux 先执行 `chmod +x tpctl`。独立 MCP 用 `pipx install https://github.com/ThingsPanel/thingspanel-mcp/releases/download/v0.3.0/thingspanel_mcp-0.3.0-py3-none-any.whl` 安装，机房桥接需要 POSIX 权限。

视频演示如何让 AI 接入一台模拟仪表、绑定大屏并核对读数。告警保留为停用的草稿。下面的告警命令使用 **tpctl 3.0.0 和独立 MCP 0.3.0**。先执行 `tpctl version` 和 `tpctl room --help`。没有这些命令时，可先用[界面教程](../device-connectivity/modbus-room.md)接入。

## 现场准备

- 管理员安装 Modbus TCP 1.0.2，给演示租户授权准确的私网 IP 和端口。平台采集端必须能访问仪表。
- 核对 FC03 大端无符号 16 位寄存器。温度 140、湿度 450 均乘 0.1，气压 913 直接取值。此任务每 10 秒轮询，其他寄存器布局需要单独适配。
- 通过安全环境注入 TPCTL_BASE_URL 和 TPCTL_TOKEN，使用租户身份。再设置同一入口的 TPCTL_AUX_BASE_URL 和独立的 TPCTL_THINGSVIS_TOKEN。远程连接使用 HTTPS。不要把令牌写进项目文件或发给模型。

## 建立项目

在新的私有目录运行 `tpctl room init > room-a.json`，根据授权目标替换示例。不要覆盖已有项目。

```json
{"project":"room-a","name":"A 区机房","host":"192.168.1.10","port":502,"unitId":1,"highTemperature":30}
```

首次部署前若要通知测试人员，先用 `tpctl notifications group GROUP_ID` 核对通知组、接收人和修订。在 JSON 对象里成对增加 notifyPolicyId 和 notifyRevision。未设置时只记录告警。策略变更后需重新核对收件人。

```bash
tpctl room plan --file room-a.json
# 确认范围后执行
tpctl room apply --file room-a.json --confirm
tpctl room verify --file room-a.json
```

plan 只在本地检查配置。apply 创建并发布物模型，接入设备，生成停用的告警草稿并绑定大屏。保留同目录的 room-a.json.state.json。检查 verify 返回的两轮 samples，三项 observedAt 都应向前推进。打开大屏确认卡片与曲线。重复应用同一文件时预期 changes 为空。

## 让 AI 通过 MCP 复查

独立 stdio 模式使用 POSIX 主机。把项目目录设为 0700，配置和状态文件设为 0600，文件名与项目代号一致。设置 THINGSPANEL_ENABLE_ROOM=1、THINGSPANEL_TPCTL_PATH 为可信程序绝对路径、THINGSPANEL_ROOM_DIR 为项目目录绝对路径。THINGSPANEL_ENCORE_BASE_URL、THINGSPANEL_COMMUNITY_BASE_URL、TPCTL_AUX_BASE_URL 使用同一入口。安全注入 THINGSPANEL_TOKEN 和 TPCTL_THINGSVIS_TOKEN。

让助手调用 room_verify，传入 `{"project":"room-a"}`。再用 encore_device_readings 查询返回的 deviceId，对齐时间后逐点比较。room_plan 的计划用于 room_apply。room_arm 与 room_rollback 分别独立预览。写入前核对目标，传同会话、同操作的 plan_hash 和 confirmed=true。

## 告警、恢复与撤回

先确认服务支持 trigger_scope 单设备范围。旧草稿不能直接启用。下面的确认命令会改变平台，按需逐条执行。

```bash
tpctl room arm --file room-a.json
# 核对设备、阈值、通知组后启用
tpctl room arm --file room-a.json --confirm
tpctl --gateway alarms list --policy RULE_ID --subject DEVICE_ID
tpctl room events --file room-a.json --episode EPISODE_ID
```

在隔离测试仪表上模拟 24 → 32 → 32 → 30℃。持续高温应只有一次触发，降至 30℃ 应恢复。另一台同名指标设备不应触发或解除本规则。用周期 ID 检查 qualified 和 clear。notificationReason 为 disabled 表示未启用通知。queued 仅表示已入队，还需查看 receipt 和收件箱。

```bash
tpctl room rollback --file room-a.json
# 确认停用本项目启用的规则
tpctl room rollback --file room-a.json --confirm
tpctl room rollback --file room-a.json
```

最后应看到 rollback-noop。回滚保留设备、历史和大屏，不会撤回已发消息。遇到版本冲突、rollback_required 或 outcome_unknown 时先查远端状态，切勿盲目重试。
