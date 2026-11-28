---
sidebar_position: 4
---

# ThingsPanel 设备接入插件开发指南

设备接入插件把设备协议或三方 API 接到 ThingsPanel。新项目使用 [Go SDK v1.1.0](https://github.com/ThingsPanel/device-connector-sdk-go/tree/v1.1.0)，三方接入的部署与租户配置可参考 [HA v1.0.0 发布源码](https://github.com/ThingsPanel/thingspanel-device-connector-homeassistant/tree/0b3240e060def50e124495f478a79ea9d1809ab0)。

## 选模板

| 接入方式 | 适用场景 | Connector Kit 模板 |
| --- | --- | --- |
| 协议接入 | 设备经 TCP 等协议与插件通信 | `templates/protocol-go`，TCP 报文、分帧与设备模拟器 |
| 三方接入 | 插件使用租户凭据调用服务 API | `templates/service-go`，接入点表单、发现、绑定对账及模拟服务 |

下载 [Connector Kit v0.1.0-rc.3 候选版压缩包](https://github.com/ThingsPanel/thingspanel-connector-kit/releases/download/v0.1.0-rc.3/thingspanel-connector-kit-v0.1.0-rc.3.tar.gz)及其 [SHA-256 校验文件](https://github.com/ThingsPanel/thingspanel-connector-kit/releases/download/v0.1.0-rc.3/thingspanel-connector-kit-v0.1.0-rc.3.tar.gz.sha256)。压缩包包含两套独立的 Go 模板和 AI Skill。旧版 SDK 的接口与配置见[迁移说明](./customProtocol.md)。

## 用 AI 辅助开发

复制整个模板目录。将 Kit 的 `skills/thingspanel-connector-dev` 添加到 AI 工具，提供厂商协议或 API 资料、样本和目标平台版本。确认字段、单位、设备标识、观测时间和命令语义，把无法查证的项标为待确认。

遥测用于时间序列，属性表示较少变化的设备信息，事件表示设备或服务上发生的情况，命令发起设备操作。按业务需要实现 SDK 的可选接口。用 `FormConfigProvider` 区分表单，用 `DeviceLister` 发现设备；服务接入使用 `NotificationHandler` 触发对账，通过托管运行身份重新读取平台绑定。提供命令时实现对应的回调并记录回执语义。

## 本地联调

运行 `go test ./...`，按模板 README 启动插件及模拟器，检查 `/health`、表单和映射结果。协议模板发送带已绑定设备编号的报文，三方模板填写模拟服务地址和令牌，发现设备并检查绑定变化。平台 API 用托管运行身份，设备遥测使用设备 MQTT 凭据。联调记录同时保留输入和输出。

## 自动安装

构建并发布目标架构镜像，将插件 ID、版本、镜像摘要、健康路径和部署要求交给平台安装目录维护方。由维护方把条目加入签名目录并分发给安装 Agent。确保镜像能拉取，插件的协议端口或三方服务网络可达。

由目标平台超级管理员在「应用管理 → 插件管理 → 插件安装」完成安装。确认插件版本和健康状态后，由租户配置自己的接入点、绑定设备并读回遥测。插件支持下行时同时验证回执和设备实际状态。

## 资源中心发布

参考 [HA 资源中心条目](https://r.thingspanel.cn/marketplace/plugins/homeassistant)，向维护方提交插件 ID、版本、图标、适用平台、安装与配置说明，以及隔离平台验收记录。详情页、统一安装跳转、签名目录与平台安装页须使用同一个 ID。当前统一跳转只接受 HA 的带参数安装目标，其他插件需由资源中心维护方接入安装路由。详细交付清单随 Connector Kit 发布。
