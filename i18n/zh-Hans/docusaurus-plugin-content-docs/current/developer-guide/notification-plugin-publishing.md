---
sidebar_position: 21
sidebar_label: 通知插件开发与上架实战
---

# 从零开发、签名和上架通知插件

适用于 ThingsPanel 社区版 **v1.4.8**。本例把一个离线群机器人做成可一键安装的插件。完成后，你可以在浏览器里配置模拟账号，触发一次水位告警，再收到一条恢复通知。整个练习不需要手机号、群地址或服务商密钥。

| 角色 | 负责什么 | 交付物 |
| --- | --- | --- |
| 插件开发者 | 实现服务、声明表单、构建和签名 | 两个架构的 ZIP、提交清单、发布者公钥 |
| 资源中心管理员 | 核实发布者、审核权限和程序、签发目录 | 可验证的在线目录和下载包 |
| 平台管理员和租户 | 安装、授权、配置渠道、绑定告警 | 可核对的触发和恢复记录 |

**版本分开管理。** 社区版提供插件接口，插件有自己的版本。例如把机器人从 `1.0.0` 升到 `1.0.1`，只需重新构建、签名并提交审核。只要现有接口能表达所需的渠道、表单、接收人和回执，就无需改动社区版前后端或安装器。新增渠道类型、自定义交互或新的权限能力时，先与平台维护者确认支持范围。

## 1. 在本地构建离线机器人

准备 Git、Go 1.23 或兼容版本、Bash。建议在 Linux 上运行。以下命令在同一个终端依次执行，从空目录开始。示例固定使用 [v1.4.8 源码](https://github.com/ThingsPanel/thingspanel-backend-community/tree/v1.4.8/notification-adapters)。正式开发可将自有代码保存在私有仓库。

```bash
git clone --depth 1 --branch v1.4.8 https://github.com/ThingsPanel/thingspanel-backend-community.git
cd thingspanel-backend-community/notification-adapters
```

打开 [simulation.go](https://github.com/ThingsPanel/thingspanel-backend-community/blob/v1.4.8/notification-adapters/cmd/notifyctl/testdata/simulation.go)。复制示例开发自己的服务时，保留启动逻辑，替换下列方法。具体请求格式、错误处理和重试边界见[通知插件接口](./notification-plugin.md)。

| 方法 | 本例行为 | 接入服务商时 |
| --- | --- | --- |
| `Manifest` | 声明 `im`、文本、固定群和两个必填字段 | 使用唯一插件 ID，声明真实表单、接收人和密钥字段 |
| `Health` | 报告进程可用 | 检查就绪状态，不发送 |
| `Validate` | 仅接受 `mode=simulate` 和 `token=test-secret` | 复核必填项及条件约束，不产生外发 |
| `Send` | 返回带投递 ID 的模拟受理结果 | 对一个目标执行一次有超时的提交，区分受理、拒绝和结果未知 |

运行时从 `NOTIFICATION_PLUGIN_LISTEN` 和 `NOTIFICATION_PLUGIN_TOKEN` 读取监听地址和鉴权令牌，用 `sdk.NewHandler` 提供 HTTP v1 服务。插件以非特权用户运行，文件系统只读，临时文件可放在 `/tmp`。默认无法访问外网。确需联网时，在下一步的清单顶层填写 `egressHosts`，仅列出审核过的服务商域名，并让客户端遵守 `HTTPS_PROXY`。

```bash
set -eu
export TP_ADAPTERS="$PWD"
work=$(mktemp -d)
go build -o "$work/notifyctl" ./cmd/notifyctl
src=./cmd/notifyctl/testdata/simulation.go
flags="-X main.id=example.robot -X main.version=1.0.0"
go run -ldflags "$flags" "$src" manifest > "$work/manifest.json"
for arch in amd64 arm64; do
  CGO_ENABLED=0 GOOS=linux GOARCH="$arch" go build -trimpath \
    -ldflags "$flags" -o "$work/plugin-$arch" "$src"
done
cd "$work"
pwd
```

脚本把插件 ID 和版本编入示例程序，同时生成两个 Linux 二进制和 `manifest.json`，最后切换到临时工作目录。示例的 `manifest` 子命令与运行时使用同一份定义。自有插件应保存鉴权后的 `GET /v1/manifest` 原始响应，避免重新排版导致摘要不一致。

### 换成自己的插件

- 复制示例到私有项目，将 `src` 改为自己的 Go 入口文件或包路径。如果保留原来的 `main.id` 和 `main.version` 变量，修改 `flags` 即可设置它们。同步修改下一步的 `entry.json` 和发布命令中的 `-id`。
- 插件 ID 最长 80 字符，至少两段，用点分隔。每段以小写字母开头，后面可用小写字母、数字、下划线或连字符。例如 `acme.oncall`。不要复用已有插件 ID。
- 插件版本固定为三段数字，例如 `1.0.1`。不要带 `v` 或第四段。每个目录条目选择一个渠道，可用 `email`、`sms`、`voice`、`im` 或 `webhook`。
- 本文的固定群配置适用于群机器人。改为短信或语音时，需同时改接收人结构、内容模式和表单，并移除固定群配置。可参考[自动化示例](https://github.com/ThingsPanel/thingspanel-backend-community/blob/v1.4.8/notification-adapters/cmd/notifyctl/integration.sh)中的手机号模板。

## 2. 生成表单和开发者签名

`manifest.json` 决定字段类型、枚举和密钥脱敏。`entry.json` 决定市场展示及用户如何选择接收目标。两份文件的插件 ID、版本和渠道必须匹配。示例中的 `default` 表示由账号绑定的固定群，`ui.simulation` 用来标记模拟记录。插件自身也必须阻止模拟模式外发。

```bash
cat > entry.json <<'JSON'
{
  "pluginId": "example.robot",
  "pluginVersion": "1.0.0",
  "name": "Offline simulation",
  "channel": "im",
  "summary": "Offline alarm and recovery test",
  "ui": {
    "recipient": {"fixed": {"kind": "chat_id", "address": "default"}},
    "simulation": {"configField": "mode", "equals": "simulate"}
  }
}
JSON
./notifyctl keygen -key publisher
./notifyctl pack -key publisher -entry entry.json -manifest manifest.json \
  -dir submission linux-amd64=./plugin-amd64 linux-arm64=./plugin-arm64
ls submission
```

预期看到 `submission.json` 和两个以摘要命名的 ZIP。闭源发布只提交完整的 `submission/` 目录及单独核实的 `publisher.pub`。**不要提交当前工作目录**，其中包含私钥。这里的密钥仅供练习。正式发布者应安全保管自己的长期密钥，后续版本复用它。

扩展表单可用 `ui.configFields` 设置标签和顺序，用 `showWhen` 控制条件显示。模板白名单可用 `ui.templates.configField` 指向字符串数组。声明 `ui.validateBinding` 或 `ui.queryReceipt` 前，分别实现 `sdk.BindingValidator` 或 `sdk.GenericReceiptQuerier`，回执声明与 `delivery_receipts` 保持一致。

## 3. 在隔离环境模拟市场审核

以下命令用第二把临时密钥扮演市场管理员。它只生成本地目录，无法让正式社区版信任你的测试包。

```bash
mkdir catalog
./notifyctl keygen -key test-root
./notifyctl publish -key test-root -dir "$PWD/catalog" \
  -submission submission -publisher publisher.pub -id example.robot@1.0.0
./notifyctl verify -key test-root.pub -dir "$PWD/catalog"
```

在 Linux AMD64 或 ARM64 上应打印 `example.robot 1.0.0`。工具按当前系统和架构筛选。macOS 下即使命令成功也可能没有输出，应在目标 Linux 环境再次验证并确认插件 ID 和版本。

### 接入测试社区版

准备独立的 v1.4.8 安装目录、数据库和卷。在上一步的临时目录执行下列命令。先将 `/path/to/isolated-thingspanel` 换成已初始化的测试安装目录。若已有其他 Compose 覆盖文件，请保留它们并将本例放在最后。

```bash
export TP_DEMO_DIR="$PWD"
cat > "$TP_DEMO_DIR/demo.yml" <<'YAML'
services:
  notification-manager:
    environment:
      TP_CATALOG_URL: /demo/catalog
      TP_CATALOG_PUBLIC_KEY: /demo/root.pub
    volumes:
      - ${TP_DEMO_DIR:?}/catalog:/demo/catalog:ro
      - ${TP_DEMO_DIR:?}/test-root.pub:/demo/root.pub:ro
YAML
cd /path/to/isolated-thingspanel
docker compose -f docker-compose.yml -f "$TP_DEMO_DIR/demo.yml" up -d
```

测试公钥只挂载到这套环境。不要替换生产信任根。需要自动化回归时，可在独立 Docker 测试机的 `notification-adapters` 目录运行 `bash cmd/notifyctl/integration.sh`。脚本还需要 Python 3、OpenSSL 和 Docker CLI，并会访问 Docker 套接字。它覆盖安装、升级、回退、撤销和卸载，浏览器操作仍需按下一节验证。

## 4. 用浏览器验证一次完整告警

1. 平台管理员打开 **资源中心 → 插件 → 消息通知 → 可安装**，找到 `Offline simulation`，点 **安装**。在 **本地** 核对 `example.robot`、版本和健康状态。
2. 点 **配置**，选择测试租户，点 **授权使用 → 配置渠道**。新建渠道，填写名称，明确选择 `simulate`，密钥填 `test-secret`。点击 **校验配置**，通过后保存，再打开该渠道并启用。
3. 在测试租户的通知中心创建通知策略，选择刚才的渠道和账号绑定的固定群。准备一个有数值型水位属性的测试设备，创建水位高于 5 米的告警规则，将触发和恢复均绑定到这条策略。
4. 通过测试设备依次上报 3、6、4 米。先确认初始值正常，再等待告警触发，最后确认恢复。打开 **通知中心 → 发送记录 → 按接收目标查看投递明细**。
5. 预期有两条模拟投递，各受理一次。示例返回的服务商消息 ID 形如 `simulated-投递ID`。可在隔离环境查投递记录核对。重放同一事件不应额外发送。模拟受理不证明真实用户收到消息。

## 5. 提交正式上架

将实际插件的说明、适用版本、出站域名、数据用途、两种架构的测试结果和签名提交目录交给[资源中心](https://r.thingspanel.cn/marketplace/plugins?category=notification)维护者。通过独立渠道核对发布者公钥。正式审核需要检查二进制行为、凭据处理、模拟模式和升级兼容性。不要提交示例密钥或实际客户数据。

管理员使用审核记录中的公钥、ID 和版本，按[发布工具说明](https://github.com/ThingsPanel/thingspanel-backend-community/blob/v1.4.8/notification-adapters/cmd/notifyctl/README.md)签发。先上传按摘要命名的包，再原子更新 `catalog.json`，保留递增的 `revision`。发布后从公网验证。

```bash
"$TP_DEMO_DIR/notifyctl" verify -key "$TP_ADAPTERS/catalog/catalog-root.pub" \
  -dir https://r.thingspanel.cn/downloads/notification/catalog/
```

升级或回退前先处理在途投递和待查询回执。需要卸载时，先解除策略绑定、停用账号并撤销租户授权，再从本地插件列表卸载。

目录需在过期前续签。官方目录按日续签，有效期 30 天。续签不更换根公钥，也无需开发者每天重打包。升级必须发布新版本并兼容原账号、接收人和内容结构。管理员可用 `withdraw` 停止新装，用 `revoke` 撤销运行路由并禁止恢复。撤销前评估已有告警策略的影响。

## 排查安装和投递问题

| 现象 | 优先检查 |
| --- | --- |
| 看不到插件 | 核对平台版本、目录地址、签名有效期、CPU 架构及版本是否已下架。 |
| 目录返回 403 | 确认前后端均已更新，使用平台管理员执行安装。租户无权安装。 |
| 安装返回 503 | 查看 `docker compose logs --tail=100 notification-manager notification-gateway notification-core`。先按失败步骤区分下载、验签、Docker 网络和启动问题，切勿直接清理全部网络。 |
| 校验未通过 | 确认枚举已选中、密钥已填写、服务端校验与字段定义相符。 |
| 已安装但没有通知 | 检查租户授权、渠道启用状态、策略绑定和告警事件。先查请求，再展开投递明细。 |

平台管理员还可查询 `GET /api/v2/notification-plugin-catalog?progress=1`。状态 `routed` 仅表示网关已就绪，还需核对安装响应和本地登记版本。
