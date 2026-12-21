---
sidebar_position: 3
title: Node-RED
---

# 用 Node-RED 发送高温通知

本例把设备上报、温度判断和通知中心连成一个流程。温度计上报 35°C 时只显示读数，上报 36°C 时还会按指定通知策略提交一条提醒。

## 安装并打开编辑器

1. 请运维人员先按[托管部署指南](https://github.com/ThingsPanel/thingspanel-node-red)准备支持 Node-RED 的社区版后端、安装器 Agent、匹配主机架构的集成包、独立数据卷和应用凭据。主机需支持 Docker Compose、Python 3 和 htpasswd。远程访问需配置 HTTPS、WebSocket 和允许平台嵌入的编辑器地址。
2. 使用指定租户的管理员账号直接登录。打开[插件市场](https://r.thingspanel.cn/marketplace/plugins)，选择 **应用集成 → Node-RED → 查看详情 → 前往平台安装**。核对自己的 ThingsPanel 地址，点击 **打开平台**。
3. 在 **本地管理** 弹窗点击 **一键安装**。如果弹窗未自动打开，点击 **资源中心** 页头的 **管理 Node-RED**，该按钮仅对有管理权限的用户显示。状态变为 **已启用** 后，从 **自动化 → Node-RED** 打开内嵌编辑器。托管实例无需再次登录。已有外部实例可能需要单独登录。

编辑器允许执行代码，只向可信管理员开放。每个租户使用独立实例。停用托管实例会中断流程，卸载会保留流程与配置。

## 准备测试设备和通知策略

- 选择一台上报摄氏温度的测试设备。确认实例有权读取该设备的遥测数据。本例用数值字段 `temperature`。
- 在通知中心为本租户新建测试策略，选择通道、接收人和 **直接通知**（`direct`）模板，点击 **保存并发布**，确认策略已启用并复制策略 ID。Node-RED 的消息来源为 `automation`，不能使用告警模板。
- 启用原生自动化桥（`GOTP_AUTOMATION_MODE=native`），沿用已有的 `GOTP_AUTOMATION_BASE_URL`、`GOTP_AUTOMATION_TOKEN`、`GOTP_AUTOMATION_DEPLOYMENT_ID`。通知服务令牌仅保留在 Encore。后端通过 `TP_NODE_RED_TENANT_ID` 绑定实例租户。将允许使用的策略 ID 加入 `TP_NODE_RED_NOTIFY_GROUPS`。将实例 API Key 去掉末尾换行后的 SHA-256 小写十六进制摘要配置到 `TP_NODE_RED_NOTIFY_KEY_SHA256`，更换密钥时同步更新。节点保留了旧字段名 **通知组 ID**。在使用通知策略的新版平台，这里填写已启用的 **通知策略 ID**，无需发布旧版通知组。服务令牌和密钥只在服务端配置。
- 先选用隔离测试通道。接入真实通道后，每条符合条件的上报都可能通知收件人。

## 从空白流程开始

点击编辑器上方的 **+** 新建流程，命名为「高温通知」。从左侧拖入以下节点，双击设置，逐个点击 **Done** 保存。

| 节点 | 配置 |
| --- | --- |
| ThingsPanel → 设备上报 | 选择托管平台连接，加载设备列表并选择测试温度计。 |
| switch | 属性类型选 `msg`，字段填 `payload.temperature`。条件选 `>`，右侧类型选数字，填 `35`。 |
| template | 写入 `msg.payload`，使用 Mustache 模板，输出纯文本。正文见下方。 |
| ThingsPanel → 通知中心 | 选择同一个平台，在「通知组 ID」中填写已授权的策略 ID，标题填「测试温度计高温提醒」。 |
| debug | 拖入三个，均显示 `msg.payload`，分别命名为「实时温度」「受理结果」「异常结果」。 |

将下列内容粘贴到 template 节点。

```text
测试温度计上报 {{payload.temperature}}°C，已超过 35°C。
```

依次连接 **设备上报 → switch → template → 通知中心**。从设备上报再拉一条线到「实时温度」。将通知中心上方输出接到「受理结果」，下方输出接到「异常结果」。点击 **Deploy**，打开右侧调试栏。

## 验证结果

依次上报 35°C 和 36°C。调试栏应显示两次读数，只有第二次出现受理结果。若设备字段不同，先查看「实时温度」的输出，再同时修改 switch 和 template 中的字段路径。

- `accepted` 表示平台已受理。在通知中心按时间、策略和标题核对发送记录及通道回执，确认是否送达。
- `invalid_input` 表示输入有误。检查平台连接、策略 ID、标题（最多 120 字）及纯文本正文（1 至 2000 字）。
- `unknown` 表示受理结果未确认。保留 `eventId`，先查通知记录，再核对策略授权、应用密钥和服务连接，避免重复发送。

此流程按每条上报判断。首次连接或重连时可能收到当前读数，持续高温也可能多次触发。若只希望越过阈值时提醒一次，请增加状态判断和恢复条件。测试结束后停用测试流程并重新部署。

更多示例见 [ThingsPanel 官方节点包](https://github.com/ThingsPanel/node-red-contrib-thingspanel)。
