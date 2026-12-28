---
sidebar_position: 3
title: Node-RED 集成与复杂规则流程
sidebar_label: Node-RED 流程编排
---

# Node-RED 集成与复杂规则流程

常规阈值告警可用[场景联动](./scene_linkage.md)。如果同一份数据要分多路处理，或者需要根据前一次触发状态决定是否通知，可以启用可选的 Node-RED 插件。

本例把设备上报、温度判断和通知中心连成一个流程。温度计上报 35°C 时只显示读数，上报 36.2°C 时还会按指定通知策略提交一条提醒。

[观看完整操作视频（1 分 57 秒）](https://thingspanel.io/video/thingspanel-node-red-rules.mp4)

视频和截图来自早期版本的本地环境，使用模拟温度计。录屏中手填通知组 ID 的步骤，在 0.1.4 托管版中改为下拉选择通知策略。

## 安装并打开编辑器

1. 平台运维人员按 [0.1.4 托管部署指南](https://github.com/ThingsPanel/thingspanel-node-red/releases/tag/v0.1.4) 一次性准备安装代理、Docker Compose、原生自动化桥和支持 WebSocket 的 HTTPS 入口。
2. 使用指定租户的管理员账号直接登录。打开[插件市场](https://r.thingspanel.cn/marketplace/plugins)，选择 **应用集成 → Node-RED → 查看详情 → 前往平台安装**。核对自己的 ThingsPanel 地址，点击 **打开平台**。
3. 在 **本地管理** 弹窗点击 **一键安装**。如果弹窗未自动打开，点击 **资源中心** 页头的 **管理 Node-RED**，该按钮仅对有管理权限的用户显示。状态变为 **已启用** 后，从 **自动化 → Node-RED** 打开内嵌编辑器。托管实例无需再次登录。已有外部实例可能需要单独登录。

编辑器允许执行代码，只向可信管理员开放。每个租户使用独立实例。停用托管实例会中断流程，卸载会保留流程与配置。

![在资源中心确认安装](./images/node-red/install.jpg)

## 准备测试设备和通知策略

- 选择一台上报摄氏温度的测试设备。确认实例有权读取该设备的遥测数据。本例用数值字段 `temperature`。
- 在通知中心为本租户选择已有直接通知策略，或新建测试策略，选择通道、接收人和 **直接通知**（`direct`）模板，点击 **保存并发布**，确认策略已启用。Node-RED 的消息来源为 `automation`，不能使用告警模板。
- 托管安装自动创建专用 API 密钥。后端与代理共用 `TP_API_KEY_FILE`，租户无需填写密钥或摘要。升级保留已部署的流程、原密钥及已有策略授权限制。升级前请先部署画布中尚未保存的修改。
- 先选用隔离测试通道。接入真实通道后，每条符合条件的上报都可能通知收件人。

## 从空白流程开始

点击编辑器上方的 **+** 新建流程，命名为「高温通知」。从左侧拖入以下节点，双击设置，逐个点击 **Done** 保存。

| 节点 | 配置 |
| --- | --- |
| ThingsPanel → 设备上报 | 选择托管平台连接，加载设备列表并选择测试温度计。 |
| switch | 属性类型选 `msg`，字段填 `payload.temperature`。条件选 `>`，右侧类型选数字，填 `35`。 |
| template | 写入 `msg.payload`，使用 Mustache 模板，输出纯文本。正文见下方。 |
| ThingsPanel → 通知中心 | 使用托管连接，下拉选择已发布的直接通知策略。只有一条可用策略时自动选中。核对接收人后，标题填「测试温度计高温提醒」。 |
| debug | 拖入三个，均显示 `msg.payload`，分别命名为「实时温度」「受理结果」「异常结果」。 |

![从设备列表选择测试温度计](./images/node-red/device.jpg)

将下列内容粘贴到 template 节点。

```text
测试温度计上报 {{payload.temperature}}°C，已超过 35°C。
```

依次连接 **设备上报 → switch → template → 通知中心**。从设备上报再拉一条线到「实时温度」。将通知中心上方输出接到「受理结果」，下方输出接到「异常结果」。点击 **Deploy**，打开右侧调试栏。

![在 switch 中配置严格大于 35 的数值条件](./images/node-red/rule.jpg)

## 验证结果

依次上报 35°C 和 36.2°C。调试栏应显示两次读数，只有第二次出现受理结果。

![35°C 时只有读数](./images/node-red/low.jpg)

若设备字段不同，先查看「实时温度」的输出，再同时修改 switch 和 template 中的字段路径。

![第二次上报 36.2°C 后出现受理回执](./images/node-red/result.jpg)

- `accepted` 表示平台已受理。在通知中心按时间、策略和标题核对发送记录及通道回执，确认是否送达。
- `invalid_input` 表示输入有误。检查平台连接、策略 ID、标题（最多 120 字）及纯文本正文（1 至 2000 字）。
- `unknown` 表示受理结果未确认。保留 `eventId`，先查通知记录，再核对策略授权、应用密钥和服务连接，避免重复发送。

此流程按每条上报判断。首次连接或重连时可能收到当前读数，持续高温也可能多次触发。若只希望越过阈值时提醒一次，请增加状态判断和恢复条件。

## 进阶：持续高温只提醒一次

保留「实时温度」分支，把 switch 换成一个 function 节点，输出仍接 template。以下代码只用于一台设备。首次超过 35°C 时放行，回落到 33°C 或以下才允许下次提醒，避免温度在 35°C 附近波动时重复触发。

```js
const t = msg.payload?.temperature;
if (!Number.isFinite(t)) return null;
if (t <= 33) {
  context.set("hot", false);
  return null;
}
if (t <= 35 || context.get("hot")) return null;
context.set("hot", true);
return msg;
```

先把 function 输出接到 debug 验证。依次输入 35、36.2、37、34、33、36，只有 36.2 和最后的 36 应通过。确认后再接回 template 并部署。

状态在消息放行时就已更新，即使通知失败也不会自动重试，需检查异常输出和发送记录。默认内存状态在实例重启后丢失。多台设备请按设备分别保存状态，避免一台设备的高温屏蔽另一台。测试完成后停用测试流程并重新部署。

更多示例见 [ThingsPanel 官方节点包](https://github.com/ThingsPanel/node-red-contrib-thingspanel)。
