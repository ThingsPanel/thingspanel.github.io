---
sidebar_position: 15
---

# 智能家居、电费燃气与天气接入（MiHomeHub）

先看想查什么数据。例如，想知道视频流有没有人在看，选 **go2rtc**。想统计一段时间内的摄像头告警，选**米家摄像头云端**。两者都不显示画面。米家温湿度计和小米插座共用一个插件，安装一次后分两个接入点配置。

[资源中心](https://r.thingspanel.cn/marketplace/plugins?category=device)中的这 18 个插件**全部开源免费**，共提供 19 种接入方式。第三方服务可能需要另行注册账号、购买订阅或支付 API 调用费用。

这些插件用于查看数据，不支持操作家电、缴费或查询天气预报。

## 安装插件并绑定设备 {#install-and-bind-a-device}

1. **超级管理员**打开下表中的资源详情，点击**查看平台可安装列表**。确认平台的[签名安装目录](https://github.com/ThingsPanel/thingspanel-installer/releases/tag/plugin-connectors-v1.0.2)包含该插件，安装匹配的版本，检查服务是否运行。
2. **租户**打开**设备接入 → 三方接入**，选择对应插件，点击**新建接入**。给每个接入点填写唯一的 `source_id`，例如 `home-plug-01`。绑定后保持该编号不变。
3. 按下表填写参数。局域网接入需确认运行插件的主机能访问设备。云端接入需使用对应地区已获授权的会话。请勿将凭据写入截图或日志。
4. 保存后发现设备，先选择一台设备、一个户号、一路视频流或一个地点。如需设备模板，选择匹配的模板后确认绑定。打开**设备详情**，对照原应用或设备核对数值和单位，再等一次上报，检查更新时间是否前进。

## 选择插件 {#choose-a-connector}

点击名称打开资源详情，点击**参数说明**查看仓库中最新的填写格式和默认值。设备详情中能看到哪些字段，取决于设备型号、账号权限和上游服务返回的数据。

### 小米与摄像头 {#xiaomi-and-cameras}

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/xiaomi.svg" width="40" height="40" alt="" /><br/>[米家MIoT云端](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi) · **开源免费** | 中国区会话，限 vchon.sensor_ht.mbs17<br/>`access_mode=cloud` `c_user_id` `service_token` `ssecurity` `cloud_device_id` `user_agent`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-device-connector-xiaomi/blob/main/service-connector/README.md) | 温度（℃）、湿度（%）<br/>`temperature` `humidity` |
| <img src="/img/mihomehub/xiaomi.svg" width="40" height="40" alt="" /><br/>[小米miIO局域网](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi) · **开源免费** | chuangmi.plug.v3 或 chuangmi.plug.v3old，32 位十六进制令牌<br/>`access_mode=lan` `host` `port` `miio_device_id` `model` `token`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-device-connector-xiaomi/blob/main/service-connector/README.md) | 插座实时功率（W）<br/>`power_watts` |
| <img src="/img/mihomehub/xiaomi-mina.svg" width="40" height="40" alt="" /><br/>[小爱音箱MiNA](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi-mina) · **开源免费** | 使用 micoapi 会话。音箱须同时有 miotDID 和 deviceID<br/>`user_id` `service_token`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-xiaomi-mina/blob/main/README.md) | 播放状态、音量<br/>`status` `volume` |
| <img src="/img/mihomehub/xiaomi-router.svg" width="40" height="40" alt="" /><br/>[小米路由器](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi-router) · **开源免费** | 指定一台可达路由器，无需扫描网段<br/>`host` `port` `router_id`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-xiaomi-router/blob/main/README.md) | 2.4 GHz 和 5 GHz Wi-Fi 是否启用<br/>`wifi_24_enabled` `wifi_5_enabled` |
| <img src="/img/mihomehub/go2rtc.svg" width="40" height="40" alt="" /><br/>[米家摄像头局域网](https://r.thingspanel.cn/marketplace/plugins/device/go2rtc) · **开源免费** | 填写 go2rtc 的 HTTPS 根地址，在已登记的流中按名称选择<br/>`base_url`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-adapter-go2rtc/blob/main/service-connector/README.md) | 流是否活跃、发布端和观看端数量<br/>`active` `producer_count` `consumer_count` |
| <img src="/img/mihomehub/mijia-camera-cloud.svg" width="40" height="40" alt="" /><br/>[米家摄像头云端](https://r.thingspanel.cn/marketplace/plugins/device/mijia-camera-cloud) · **开源免费** | 中国区。did 是摄像头编号，device_id 属于会话。默认统计最近 300 秒<br/>`did` `user_id` `c_user_id` `device_id` `user_agent` `service_token` `ssecurity` `lookback_seconds`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-mijia-camera-cloud/blob/main/README.md) | 事件数、告警数、时长和统计窗口<br/>`event_count` `alarm_count` `total_duration_seconds` `latest_duration_seconds` `window_seconds` |

### 空调与温湿度传感器 {#air-conditioners-and-sensors}

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/gree-lan.svg" width="40" height="40" alt="" /><br/>[格力局域网](https://r.thingspanel.cn/marketplace/plugins/device/gree-lan) · **开源免费** | 一台 V1 Wi-Fi 空调，使用 16 字节会话密钥<br/>`host` `port` `mac` `session_key`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-gree-lan/blob/main/README.md) | 开关、模式、设温整数部分和风速<br/>`Pow` `Mod` `SetTem` `WdSpd` |
| <img src="/img/mihomehub/gree-cloud.svg" width="40" height="40" alt="" /><br/>[格力云端](https://r.thingspanel.cn/marketplace/plugins/device/gree-cloud) · **开源免费** | Gree+ 授权的独立空调，12 位 MAC，协议 3.2 及以上<br/>`region` `uid` `token` `device_macs`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-gree-cloud/blob/main/README.md) | 开关、模式、设温、风速和传感器原始值<br/>`Pow` `Mod` `SetTem` `WdSpd` `TemSen` `SetDeciTem` |
| <img src="/img/mihomehub/midea-lan.svg" width="40" height="40" alt="" /><br/>[美的局域网](https://r.thingspanel.cn/marketplace/plugins/device/midea-lan) · **开源免费** | 家用 0xAC 空调。V2 选 2，V3 另填 token 和 key<br/>`host` `port` `device_id` `version`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-midea-lan/blob/main/README.md) | 模式、设温、风速、室内外温度及故障码<br/>`power` `mode` `target_temperature` `fan_speed` `indoor_temperature` `outdoor_temperature` `error_code` |
| <img src="/img/mihomehub/midea-cloud.svg" width="40" height="40" alt="" /><br/>[美的云端](https://r.thingspanel.cn/marketplace/plugins/device/midea-cloud) · **开源免费** | 中国大陆美居账号<br/>`access_token`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-midea-cloud/blob/main/README.md) | 空调在线状态和类型，不含温度<br/>`online` `appliance_type` |
| <img src="/img/mihomehub/haier-cloud.svg" width="40" height="40" alt="" /><br/>[海尔智家](https://r.thingspanel.cn/marketplace/plugins/device/haier-cloud) · **开源免费** | 应用与会话信息须匹配，只发现在线空调<br/>`access_token` `app_id` `app_key` `client_id`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-haier-cloud/blob/main/README.md) | 云端返回的温度、模式、风速和开关<br/>`indoorTemperature` `targetTemperature` `operationMode` `windSpeed` `onOffStatus` |
| <img src="/img/mihomehub/tuya-cloud.svg" width="40" height="40" alt="" /><br/>[涂鸦云端](https://r.thingspanel.cn/marketplace/plugins/device/tuya-cloud) · **开源免费** | 关联智能生活账号，选择项目所在区域，确认家庭权限<br/>`client_id` `client_secret` `app_uid` `region`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-tuya-cloud/blob/main/README.md) | wsdcg 传感器温湿度原始值，不换算单位<br/>`va_temperature` `va_humidity` |

### 扫地机器人 {#robot-vacuums}

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/roborock-lan.svg" width="40" height="40" alt="" /><br/>[石头局域网](https://r.thingspanel.cn/marketplace/plugins/device/roborock-lan) · **开源免费** | 一台扫地机，手动选择 1.0 或 L01<br/>`host` `port` `device_id` `local_key` `protocol_version`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-roborock-lan/blob/main/README.md) | 电量、状态、故障码、清扫时长和面积等<br/>`battery` `state` `error_code` `clean_time` `clean_area` `fan_power` `in_cleaning` |
| <img src="/img/mihomehub/roborock-cloud.svg" width="40" height="40" alt="" /><br/>[石头云端](https://r.thingspanel.cn/marketplace/plugins/device/roborock-cloud) · **开源免费** | 使用指定家庭的服务器地址和授权会话<br/>`home_id` `a` `u` `s` `h`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-roborock-cloud/blob/main/README.md) | 云端最近的在线状态、电量、工作状态和故障码<br/>`online` `battery_percent` `state` `error_code` |

### 电费与燃气费 {#electricity-and-gas}

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/csg-power.svg" width="40" height="40" alt="" /><br/>[南方电网](https://r.thingspanel.cn/marketplace/plugins/device/csg-power) · **开源免费** | 使用已授权客户编号<br/>`auth_token` `cust_number`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-csg-power/blob/main/README.md) | 余额、欠费和昨日用电量<br/>`balance_yuan` `arrears_yuan` `yesterday_kwh` |
| <img src="/img/mihomehub/stategrid-power.svg" width="40" height="40" alt="" /><br/>[网上国网](https://r.thingspanel.cn/marketplace/plugins/device/stategrid-power) · **开源免费** | 使用 95598 网页会话，选择家庭户号<br/>`key_code` `token` `access_token` `access_deadline` `user_info`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-stategrid-power/blob/main/README.md) | 余额和历史欠费，不含日用电量<br/>`balance_yuan` `arrears_yuan` |
| <img src="/img/mihomehub/guizhou-gas.svg" width="40" height="40" alt="" /><br/>[贵州燃气](https://r.thingspanel.cn/marketplace/plugins/device/guizhou-gas) · **开源免费** | 使用已绑定燃气户号的微信身份<br/>`token` `openid`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-guizhou-gas/blob/main/README.md) | 余额和当前应缴金额<br/>`value` `arrears` |

### 实况天气 {#current-weather}

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/open-meteo.svg" width="40" height="40" alt="" /><br/>[Open-Meteo气象](https://r.thingspanel.cn/marketplace/plugins/device/open-meteo) · **开源免费** | 填写经纬度，按需设置时区<br/>`latitude` `longitude`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-open-meteo/blob/main/README.md) | 当前气温和相对湿度<br/>`temperature_2m` `relative_humidity_2m` |
| <img src="/img/mihomehub/qweather.svg" width="40" height="40" alt="" /><br/>[和风天气](https://r.thingspanel.cn/marketplace/plugins/device/qweather) · **开源免费** | 使用自己的和风天气服务地址及密钥<br/>`api_host` `api_key` `latitude` `longitude`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-qweather/blob/main/README.md) | 当前气温（℃）<br/>`temperature_c` |

## 查不到数据怎么办 {#if-readings-are-missing}

- **找不到安装入口**。请管理员核对目标平台的签名目录版本和安装权限。
- **发现列表为空**。检查网络、账号地区、会话有效期和型号。使用 go2rtc 时先确认视频流已登记。
- **绑定后没有数据**。依次检查服务健康状态、绑定同步和 MQTT 消息接收。请管理员先查平台最新遥测数据，再判断是否为页面显示问题。查看米家摄像头云端事件时，请核对统计时间范围。告警数为空时，不能按零告警处理。
