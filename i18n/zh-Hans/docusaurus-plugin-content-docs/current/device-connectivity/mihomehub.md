---
sidebar_position: 15
---

# 智能家居、电费燃气与天气接入（MiHomeHub）

先看想查什么数据。例如，想知道视频流有没有人在看，选 **go2rtc**。想统计一段时间内的摄像头告警，选**米家摄像头云端**。两者都不显示画面。米家温湿度计和小米插座共用一个插件，安装一次后分两个接入点配置。

18 个插件提供 19 种接入方式，供查看数据使用，不支持操作家电、缴费或查询天气预报。免费和收费标识与[资源中心](https://r.thingspanel.cn/marketplace/plugins?category=device)一致，平台使用权益与第三方服务要求请分别核对。

:::note
19 种接入方式的模拟测试共返回 62 个示例字段。真机、真实账号及正式平台从安装到设备详情持续更新的全流程仍待验证。建议先接入一台设备核对。
:::

## 安装插件并绑定设备

1. **超级管理员**打开下表中的资源详情，点击**查看平台可安装列表**。确认平台的[签名安装目录](https://github.com/ThingsPanel/thingspanel-installer/releases/tag/plugin-connectors-v1.0.2)包含该插件，安装匹配的版本，检查服务是否运行。
2. **租户**打开**设备接入 → 三方接入**，选择对应插件，点击**新建接入**。给每个接入点填写唯一的 `source_id`，例如 `home-plug-01`。绑定后保持该编号不变。
3. 按下表填写参数。局域网接入需确认运行插件的主机能访问设备。云端接入需使用对应地区已获授权的会话。请勿将凭据写入截图或日志。
4. 保存后发现设备，先选择一台设备、一个户号、一路视频流或一个地点。如需设备模板，选择匹配的模板后确认绑定。打开**设备详情**，对照原应用或设备核对数值和单位，再等一次上报，检查更新时间是否前进。

## 选择插件

点击名称打开资源详情，点击**参数说明**查看发布版本的填写格式和默认值。最后一列列出模拟样例字段，实际返回内容取决于型号、权限和上游服务。

### 小米与摄像头

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/xiaomi.svg" width="40" height="40" alt="" /><br/>[米家MIoT云端](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi) · **免费** | 中国区会话，限 vchon.sensor_ht.mbs17<br/>`access_mode=cloud` `c_user_id` `service_token` `ssecurity` `cloud_device_id` `user_agent`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-device-connector-xiaomi/tree/33fe537459abcde79ac23915a352c33586f6ef5b/service-connector) | 温度（℃）、湿度（%）<br/>`temperature` `humidity` |
| <img src="/img/mihomehub/xiaomi.svg" width="40" height="40" alt="" /><br/>[小米miIO局域网](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi) · **免费** | chuangmi.plug.v3 或 chuangmi.plug.v3old，32 位十六进制令牌<br/>`access_mode=lan` `host` `port` `miio_device_id` `model` `token`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-device-connector-xiaomi/tree/33fe537459abcde79ac23915a352c33586f6ef5b/service-connector) | 插座实时功率（W）<br/>`power_watts` |
| <img src="/img/mihomehub/xiaomi-mina.svg" width="40" height="40" alt="" /><br/>[小爱音箱MiNA](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi-mina) · **收费** | 使用 micoapi 会话。音箱须同时有 miotDID 和 deviceID<br/>`user_id` `service_token`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-xiaomi-mina/tree/78188ec864084ceddeca941923fa50529cd00afc) | 播放状态、音量<br/>`status` `volume` |
| <img src="/img/mihomehub/xiaomi-router.svg" width="40" height="40" alt="" /><br/>[小米路由器](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi-router) · **收费** | 指定一台可达路由器，无需扫描网段<br/>`host` `port` `router_id`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-xiaomi-router/tree/ecdff0d8a439c634016f8e0d390e02eabe4817bc) | 2.4 GHz 和 5 GHz Wi-Fi 是否启用<br/>`wifi_24_enabled` `wifi_5_enabled` |
| <img src="/img/mihomehub/go2rtc.svg" width="40" height="40" alt="" /><br/>[米家摄像头局域网](https://r.thingspanel.cn/marketplace/plugins/device/go2rtc) · **免费** | 填写 go2rtc 的 HTTPS 根地址，在已登记的流中按名称选择<br/>`base_url`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-adapter-go2rtc/tree/4be436a52a95c21514fed74f1461387262cbee04/service-connector) | 流是否活跃、发布端和观看端数量<br/>`active` `producer_count` `consumer_count` |
| <img src="/img/mihomehub/mijia-camera-cloud.svg" width="40" height="40" alt="" /><br/>[米家摄像头云端](https://r.thingspanel.cn/marketplace/plugins/device/mijia-camera-cloud) · **收费** | 中国区。did 是摄像头编号，device_id 属于会话。默认统计最近 300 秒<br/>`did` `user_id` `c_user_id` `device_id` `user_agent` `service_token` `ssecurity` `lookback_seconds`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-mijia-camera-cloud/tree/ed410a437035f09b179d14fcf80b8b4aab18b9ab) | 事件数、告警数、时长和统计窗口<br/>`event_count` `alarm_count` `total_duration_seconds` `latest_duration_seconds` `window_seconds` |

### 空调与温湿度传感器

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/gree-lan.svg" width="40" height="40" alt="" /><br/>[格力局域网](https://r.thingspanel.cn/marketplace/plugins/device/gree-lan) · **收费** | 一台 V1 Wi-Fi 空调，使用 16 字节会话密钥<br/>`host` `port` `mac` `session_key`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-gree-lan/tree/1f18f7f2ba626bd885058a852c38bee3b84c5b2f) | 开关、模式、设温整数部分和风速<br/>`Pow` `Mod` `SetTem` `WdSpd` |
| <img src="/img/mihomehub/gree-cloud.svg" width="40" height="40" alt="" /><br/>[格力云端](https://r.thingspanel.cn/marketplace/plugins/device/gree-cloud) · **收费** | Gree+ 授权的独立空调，12 位 MAC，协议 3.2 及以上<br/>`region` `uid` `token` `device_macs`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-gree-cloud/tree/8118a00ecdef0ae5bda6e90231e006c170e42097) | 开关、模式、设温、风速和传感器原始值<br/>`Pow` `Mod` `SetTem` `WdSpd` `TemSen` `SetDeciTem` |
| <img src="/img/mihomehub/midea-lan.svg" width="40" height="40" alt="" /><br/>[美的局域网](https://r.thingspanel.cn/marketplace/plugins/device/midea-lan) · **收费** | 家用 0xAC 空调。V2 选 2，V3 另填 token 和 key<br/>`host` `port` `device_id` `version`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-midea-lan/tree/f953175b3987e79d6cc20e671b5f75de541cb1fc) | 模式、设温、风速、室内外温度及故障码<br/>`power` `mode` `target_temperature` `fan_speed` `indoor_temperature` `outdoor_temperature` `error_code` |
| <img src="/img/mihomehub/midea-cloud.svg" width="40" height="40" alt="" /><br/>[美的云端](https://r.thingspanel.cn/marketplace/plugins/device/midea-cloud) · **收费** | 中国大陆美居账号<br/>`access_token`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-midea-cloud/tree/2701a99d82405c9a3ac5454a50e17c86574e1508) | 空调在线状态和类型，不含温度<br/>`online` `appliance_type` |
| <img src="/img/mihomehub/haier-cloud.svg" width="40" height="40" alt="" /><br/>[海尔智家](https://r.thingspanel.cn/marketplace/plugins/device/haier-cloud) · **收费** | 应用与会话信息须匹配，只发现在线空调<br/>`access_token` `app_id` `app_key` `client_id`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-haier-cloud/tree/9e5ad0cda190589596f3dd40ff49947a8a271991) | 云端返回的温度、模式、风速和开关<br/>`indoorTemperature` `targetTemperature` `operationMode` `windSpeed` `onOffStatus` |
| <img src="/img/mihomehub/tuya-cloud.svg" width="40" height="40" alt="" /><br/>[涂鸦云端](https://r.thingspanel.cn/marketplace/plugins/device/tuya-cloud) · **收费** | 关联智能生活账号，选择项目所在区域，确认家庭权限<br/>`client_id` `client_secret` `app_uid` `region`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-tuya-cloud/tree/c4c1a601f606b09ea34e011b9eb1601aaea4f244) | wsdcg 传感器温湿度原始值，不换算单位<br/>`va_temperature` `va_humidity` |

### 扫地机器人

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/roborock-lan.svg" width="40" height="40" alt="" /><br/>[石头局域网](https://r.thingspanel.cn/marketplace/plugins/device/roborock-lan) · **收费** | 一台扫地机，手动选择 1.0 或 L01<br/>`host` `port` `device_id` `local_key` `protocol_version`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-roborock-lan/tree/ebefb6ea90879a14e21d3e9cb306b46c65782631) | 电量、状态、故障码、清扫时长和面积等<br/>`battery` `state` `error_code` `clean_time` `clean_area` `fan_power` `in_cleaning` |
| <img src="/img/mihomehub/roborock-cloud.svg" width="40" height="40" alt="" /><br/>[石头云端](https://r.thingspanel.cn/marketplace/plugins/device/roborock-cloud) · **收费** | 使用指定家庭的服务器地址和授权会话<br/>`home_id` `a` `u` `s` `h`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-roborock-cloud/tree/964d80ee069228d8fda2293edf94a34c885050db) | 云端最近的在线状态、电量、工作状态和故障码<br/>`online` `battery_percent` `state` `error_code` |

### 电费与燃气费

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/csg-power.svg" width="40" height="40" alt="" /><br/>[南方电网](https://r.thingspanel.cn/marketplace/plugins/device/csg-power) · **收费** | 使用已授权客户编号<br/>`auth_token` `cust_number`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-csg-power/tree/265dfb122fe47651a2b5debb6edd5377dfed4056) | 余额、欠费和昨日用电量<br/>`balance_yuan` `arrears_yuan` `yesterday_kwh` |
| <img src="/img/mihomehub/stategrid-power.svg" width="40" height="40" alt="" /><br/>[网上国网](https://r.thingspanel.cn/marketplace/plugins/device/stategrid-power) · **收费** | 使用 95598 网页会话，选择家庭户号<br/>`key_code` `token` `access_token` `access_deadline` `user_info`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-stategrid-power/tree/61841f15c2e498a1e1cb662260166b0abdc6f235) | 余额和历史欠费，不含日用电量<br/>`balance_yuan` `arrears_yuan` |
| <img src="/img/mihomehub/guizhou-gas.svg" width="40" height="40" alt="" /><br/>[贵州燃气](https://r.thingspanel.cn/marketplace/plugins/device/guizhou-gas) · **收费** | 使用已绑定燃气户号的微信身份<br/>`token` `openid`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-guizhou-gas/tree/5ef8370369d8b0e19fd9682571c20961bff74557) | 余额和当前应缴金额<br/>`value` `arrears` |

### 实况天气

| 资源入口 | 接入点配置 | 可核对的数据 |
| --- | --- | --- |
| <img src="/img/mihomehub/open-meteo.svg" width="40" height="40" alt="" /><br/>[Open-Meteo气象](https://r.thingspanel.cn/marketplace/plugins/device/open-meteo) · **收费** | 填写经纬度，按需设置时区<br/>`latitude` `longitude`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-open-meteo/tree/3e0e7c9a97d9ecdf14ae548f9367c67828a026df) | 当前气温和相对湿度<br/>`temperature_2m` `relative_humidity_2m` |
| <img src="/img/mihomehub/qweather.svg" width="40" height="40" alt="" /><br/>[和风天气](https://r.thingspanel.cn/marketplace/plugins/device/qweather) · **收费** | 使用自己的和风天气服务地址及密钥<br/>`api_host` `api_key` `latitude` `longitude`<br/>[参数说明](https://github.com/ThingsPanel/thingspanel-plugin-qweather/tree/240e613c159e14c6fc03097f951e6cca7e6eb018) | 当前气温（℃）<br/>`temperature_c` |

## 查不到数据怎么办

- **找不到安装入口**。请管理员核对目标平台的签名目录版本和安装权限。
- **发现列表为空**。检查网络、账号地区、会话有效期和型号。使用 go2rtc 时先确认视频流已登记。
- **绑定后没有数据**。依次检查服务健康状态、绑定同步和 MQTT 消息接收。请管理员先查平台最新遥测数据，再判断是否为页面显示问题。米家摄像头云端曾在测试中绑定成功但未返回字段，此时不能把空值当作零告警。
