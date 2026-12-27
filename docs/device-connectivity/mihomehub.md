---
sidebar_position: 15
---

# Smart home, utilities and weather (MiHomeHub)

Choose a connector by the data you need. For example, **go2rtc** reads the status of a registered stream. **Xiaomi camera events** counts alarms in a time window. Neither shows video. Xiaomi’s cloud sensor and LAN plug share one installation, with a separate access point for each mode.

These 18 connectors cover 19 configurations. They display data only. They cannot operate appliances, take payments or provide weather forecasts. Free and paid labels follow the [resource center](https://r.thingspanel.cn/marketplace/plugins?category=device). Check your platform entitlements and any third-party service requirements separately.

:::note
Simulators returned 62 example fields across the 19 configurations. Verification with physical devices, live accounts and continuous updates in Device Details after installation is still pending. Start with one device.
:::

## Install and bind a device

1. **Administrator** — Open the resource link in the tables below and choose **View installable plugins** (查看平台可安装列表). Check that your platform has the connector in its [signed catalog](https://github.com/ThingsPanel/thingspanel-installer/releases/tag/plugin-connectors-v1.0.2). Install the matching version and check that the service is running.
2. **Tenant** — Go to **Device Access → Third-party Access** (设备接入 → 三方接入), select the connector and choose **New Access** (新建接入). Give each access point a unique, stable `source_id`, such as `home-plug-01`. Keep it unchanged after binding.
3. Fill in the settings below. Check LAN reachability from the connector host. For cloud services, use an authorized session for the correct region. Keep credentials out of screenshots and logs.
4. Save and run discovery. Select one device, account, stream or location. Choose the matching template if prompted and confirm the binding. Open **Device Details**, compare the value and unit with the original source, then wait for the next report and check that the timestamp advances.

## Choose a connector

The first link opens the resource page. **Settings** opens the released connector’s README with parameter formats and defaults. The last column lists fields from simulated examples. Actual fields depend on model, permissions and upstream responses.

### Xiaomi and cameras

| Resource | Access point settings | Example readings |
| --- | --- | --- |
| <img src="/img/mihomehub/xiaomi.svg" width="40" height="40" alt="" /><br/>[Xiaomi MIoT cloud](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi) · **Free** | Mainland China session, vchon.sensor_ht.mbs17 only<br/>`access_mode=cloud` `c_user_id` `service_token` `ssecurity` `cloud_device_id` `user_agent`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-device-connector-xiaomi/tree/33fe537459abcde79ac23915a352c33586f6ef5b/service-connector) | Temperature (°C), humidity (%)<br/>`temperature` `humidity` |
| <img src="/img/mihomehub/xiaomi.svg" width="40" height="40" alt="" /><br/>[Xiaomi miIO LAN](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi) · **Free** | chuangmi.plug.v3 or chuangmi.plug.v3old, 32 hex digits for the token<br/>`access_mode=lan` `host` `port` `miio_device_id` `model` `token`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-device-connector-xiaomi/tree/33fe537459abcde79ac23915a352c33586f6ef5b/service-connector) | Plug power (W)<br/>`power_watts` |
| <img src="/img/mihomehub/xiaomi-mina.svg" width="40" height="40" alt="" /><br/>[XiaoAI speaker, MiNA](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi-mina) · **Paid** | Use a micoapi session. The speaker needs both miotDID and deviceID<br/>`user_id` `service_token`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-xiaomi-mina/tree/78188ec864084ceddeca941923fa50529cd00afc) | Playback status and volume<br/>`status` `volume` |
| <img src="/img/mihomehub/xiaomi-router.svg" width="40" height="40" alt="" /><br/>[Xiaomi router](https://r.thingspanel.cn/marketplace/plugins/device/xiaomi-router) · **Paid** | Specify one reachable router. No network scan<br/>`host` `port` `router_id`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-xiaomi-router/tree/ecdff0d8a439c634016f8e0d390e02eabe4817bc) | Whether each Wi-Fi band is enabled<br/>`wifi_24_enabled` `wifi_5_enabled` |
| <img src="/img/mihomehub/go2rtc.svg" width="40" height="40" alt="" /><br/>[Camera stream, go2rtc](https://r.thingspanel.cn/marketplace/plugins/device/go2rtc) · **Free** | Use the go2rtc HTTPS root URL and select a registered stream by name<br/>`base_url`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-adapter-go2rtc/tree/4be436a52a95c21514fed74f1461387262cbee04/service-connector) | Stream activity, producer and consumer counts<br/>`active` `producer_count` `consumer_count` |
| <img src="/img/mihomehub/mijia-camera-cloud.svg" width="40" height="40" alt="" /><br/>[Xiaomi camera events](https://r.thingspanel.cn/marketplace/plugins/device/mijia-camera-cloud) · **Paid** | Mainland China. Use the camera DID and the session device ID. Default window is 300 seconds<br/>`did` `user_id` `c_user_id` `device_id` `user_agent` `service_token` `ssecurity` `lookback_seconds`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-mijia-camera-cloud/tree/ed410a437035f09b179d14fcf80b8b4aab18b9ab) | Event and alarm counts, durations and time window<br/>`event_count` `alarm_count` `total_duration_seconds` `latest_duration_seconds` `window_seconds` |

### Air conditioners and sensors

| Resource | Access point settings | Example readings |
| --- | --- | --- |
| <img src="/img/mihomehub/gree-lan.svg" width="40" height="40" alt="" /><br/>[Gree LAN](https://r.thingspanel.cn/marketplace/plugins/device/gree-lan) · **Paid** | One V1 Wi-Fi AC and a 16-byte session key<br/>`host` `port` `mac` `session_key`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-gree-lan/tree/1f18f7f2ba626bd885058a852c38bee3b84c5b2f) | Power, mode, integer part of setpoint and fan speed<br/>`Pow` `Mod` `SetTem` `WdSpd` |
| <img src="/img/mihomehub/gree-cloud.svg" width="40" height="40" alt="" /><br/>[Gree cloud](https://r.thingspanel.cn/marketplace/plugins/device/gree-cloud) · **Paid** | Standalone AC in Gree+, 12-digit MAC and protocol 3.2 or later<br/>`region` `uid` `token` `device_macs`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-gree-cloud/tree/8118a00ecdef0ae5bda6e90231e006c170e42097) | Power, mode, setpoint, fan speed and raw sensor reading<br/>`Pow` `Mod` `SetTem` `WdSpd` `TemSen` `SetDeciTem` |
| <img src="/img/mihomehub/midea-lan.svg" width="40" height="40" alt="" /><br/>[Midea LAN](https://r.thingspanel.cn/marketplace/plugins/device/midea-lan) · **Paid** | Residential 0xAC unit. Select 2 for V2. V3 also needs token and key<br/>`host` `port` `device_id` `version`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-midea-lan/tree/f953175b3987e79d6cc20e671b5f75de541cb1fc) | Mode, setpoint, fan speed, indoor and outdoor temperature and fault code<br/>`power` `mode` `target_temperature` `fan_speed` `indoor_temperature` `outdoor_temperature` `error_code` |
| <img src="/img/mihomehub/midea-cloud.svg" width="40" height="40" alt="" /><br/>[Midea cloud](https://r.thingspanel.cn/marketplace/plugins/device/midea-cloud) · **Paid** | Mainland China Meiju account<br/>`access_token`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-midea-cloud/tree/2701a99d82405c9a3ac5454a50e17c86574e1508) | AC availability and type. No temperature<br/>`online` `appliance_type` |
| <img src="/img/mihomehub/haier-cloud.svg" width="40" height="40" alt="" /><br/>[Haier Smart Home](https://r.thingspanel.cn/marketplace/plugins/device/haier-cloud) · **Paid** | Use matching app and session credentials. Only online ACs are discovered<br/>`access_token` `app_id` `app_key` `client_id`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-haier-cloud/tree/9e5ad0cda190589596f3dd40ff49947a8a271991) | Temperature, mode, fan speed and power if reported<br/>`indoorTemperature` `targetTemperature` `operationMode` `windSpeed` `onOffStatus` |
| <img src="/img/mihomehub/tuya-cloud.svg" width="40" height="40" alt="" /><br/>[Tuya cloud](https://r.thingspanel.cn/marketplace/plugins/device/tuya-cloud) · **Paid** | Link a Smart Life account, match the project region and check home permissions<br/>`client_id` `client_secret` `app_uid` `region`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-tuya-cloud/tree/c4c1a601f606b09ea34e011b9eb1601aaea4f244) | Raw wsdcg temperature and humidity without unit conversion<br/>`va_temperature` `va_humidity` |

### Robot vacuums

| Resource | Access point settings | Example readings |
| --- | --- | --- |
| <img src="/img/mihomehub/roborock-lan.svg" width="40" height="40" alt="" /><br/>[Roborock LAN](https://r.thingspanel.cn/marketplace/plugins/device/roborock-lan) · **Paid** | One vacuum. Select 1.0 or L01 manually<br/>`host` `port` `device_id` `local_key` `protocol_version`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-roborock-lan/tree/ebefb6ea90879a14e21d3e9cb306b46c65782631) | Battery, state, fault code, cleaning time and area<br/>`battery` `state` `error_code` `clean_time` `clean_area` `fan_power` `in_cleaning` |
| <img src="/img/mihomehub/roborock-cloud.svg" width="40" height="40" alt="" /><br/>[Roborock cloud](https://r.thingspanel.cn/marketplace/plugins/device/roborock-cloud) · **Paid** | Use the server address and session for the selected home<br/>`home_id` `a` `u` `s` `h`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-roborock-cloud/tree/964d80ee069228d8fda2293edf94a34c885050db) | Last reported availability, battery, state and fault code<br/>`online` `battery_percent` `state` `error_code` |

### Electricity and gas

| Resource | Access point settings | Example readings |
| --- | --- | --- |
| <img src="/img/mihomehub/csg-power.svg" width="40" height="40" alt="" /><br/>[China Southern Power Grid](https://r.thingspanel.cn/marketplace/plugins/device/csg-power) · **Paid** | Use an authorized customer number<br/>`auth_token` `cust_number`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-csg-power/tree/265dfb122fe47651a2b5debb6edd5377dfed4056) | Balance, arrears and yesterday’s consumption<br/>`balance_yuan` `arrears_yuan` `yesterday_kwh` |
| <img src="/img/mihomehub/stategrid-power.svg" width="40" height="40" alt="" /><br/>[State Grid](https://r.thingspanel.cn/marketplace/plugins/device/stategrid-power) · **Paid** | Use a 95598 web session and select a residential account<br/>`key_code` `token` `access_token` `access_deadline` `user_info`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-stategrid-power/tree/61841f15c2e498a1e1cb662260166b0abdc6f235) | Balance and past arrears. No daily consumption<br/>`balance_yuan` `arrears_yuan` |
| <img src="/img/mihomehub/guizhou-gas.svg" width="40" height="40" alt="" /><br/>[Guizhou Gas](https://r.thingspanel.cn/marketplace/plugins/device/guizhou-gas) · **Paid** | Use the WeChat identity linked to the gas account<br/>`token` `openid`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-guizhou-gas/tree/5ef8370369d8b0e19fd9682571c20961bff74557) | Balance and amount due<br/>`value` `arrears` |

### Current weather

| Resource | Access point settings | Example readings |
| --- | --- | --- |
| <img src="/img/mihomehub/open-meteo.svg" width="40" height="40" alt="" /><br/>[Open-Meteo](https://r.thingspanel.cn/marketplace/plugins/device/open-meteo) · **Paid** | Set coordinates and optionally a time zone<br/>`latitude` `longitude`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-open-meteo/tree/3e0e7c9a97d9ecdf14ae548f9367c67828a026df) | Current temperature and relative humidity<br/>`temperature_2m` `relative_humidity_2m` |
| <img src="/img/mihomehub/qweather.svg" width="40" height="40" alt="" /><br/>[QWeather](https://r.thingspanel.cn/marketplace/plugins/device/qweather) · **Paid** | Use your own QWeather API host and key<br/>`api_host` `api_key` `latitude` `longitude`<br/>[Settings](https://github.com/ThingsPanel/thingspanel-plugin-qweather/tree/240e613c159e14c6fc03097f951e6cca7e6eb018) | Current temperature (°C)<br/>`temperature_c` |

## If readings are missing

- **No install option** — Check the signed catalog version and administrator permissions on the target platform.
- **Discovery is empty** — Check network access, account region, session expiry and model support. For go2rtc, first confirm the stream is registered.
- **Bound but no readings** — Check service health, binding sync and MQTT delivery. Ask the administrator to check the platform’s latest telemetry before diagnosing the page. A Xiaomi camera cloud test reached binding but returned no fields. Missing data does not mean zero alarms.
