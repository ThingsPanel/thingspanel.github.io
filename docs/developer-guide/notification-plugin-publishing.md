---
sidebar_position: 21
sidebar_label: Publish a notification plugin
---

# Build, sign and publish a notification plugin

This walkthrough targets **ThingsPanel Community v1.4.8**. Build an offline group robot, install it from a test catalog, configure an account and check two simulated notifications for an alarm and its recovery. No provider credentials, phone numbers or group URLs are needed.

| Role | Responsibility | Output |
| --- | --- | --- |
| Developer | Implement the service, describe the form, build and sign | Two architecture packages, a submission manifest and a public key |
| Marketplace operator | Verify identity, permissions and runtime behavior, then sign the catalog | Downloadable packages and a verifiable catalog |
| Platform administrator and tenant | Install, grant access, configure a channel and bind an alarm | Trigger and recovery records |

**Version the plugin independently.** To update the robot from `1.0.0` to `1.0.1`, rebuild, sign and submit it for review. When the existing channel, form, recipient and receipt capabilities cover your integration, the frontend, backend and installer can stay on their current versions. Discuss new channel types, custom interactions or permissions with the platform maintainers first.

## 1. Build an offline robot

Use Git, Bash and Go 1.23 or a compatible version, preferably on Linux. Start in an empty directory and run the steps in one shell. The example uses the [v1.4.8 sources](https://github.com/ThingsPanel/thingspanel-backend-community/tree/v1.4.8/notification-adapters). You can keep your own implementation in a private repository.

```bash
git clone --depth 1 --branch v1.4.8 https://github.com/ThingsPanel/thingspanel-backend-community.git
cd thingspanel-backend-community/notification-adapters
```

Read [simulation.go](https://github.com/ThingsPanel/thingspanel-backend-community/blob/v1.4.8/notification-adapters/cmd/notifyctl/testdata/simulation.go). Keep the startup logic when adapting it and implement the methods below. See the [notification interface guide](./notification-plugin.md) for request formats, errors and retry semantics.

| Method | Example | Provider integration |
| --- | --- | --- |
| `Manifest` | IM text, a fixed group and two required fields | Declare a unique ID, configuration, recipients and secret fields |
| `Health` | Reports process readiness | Check readiness without sending |
| `Validate` | Accepts only `mode=simulate` and `token=test-secret` | Validate required fields and conditional constraints without sending |
| `Send` | Returns a simulated acceptance with the delivery ID | Make one bounded attempt per target and distinguish accepted, rejected and unknown outcomes |

Read `NOTIFICATION_PLUGIN_LISTEN` and `NOTIFICATION_PLUGIN_TOKEN` at startup and use `sdk.NewHandler` for HTTP v1. The process runs unprivileged with a read-only filesystem and temporary space in `/tmp`. Outbound networking is disabled by default. For a provider connection, declare approved domains in the top-level `egressHosts` field of the next step's entry and use a client that respects `HTTPS_PROXY`.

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

The script injects the ID and version, builds both Linux binaries and changes into the temporary working directory. The sample's `manifest` command uses the same definition as the running service. For your own implementation, save the exact authenticated `GET /v1/manifest` response. Reformatting can change its digest.

### Adapt the example

- Copy the sample into your private project and set `src` to your Go entry file or package. If you retain `main.id` and `main.version`, set them with `flags`. Update `entry.json` and the publication command's `-id` to match.
- Use a unique ID of at most 80 characters with at least two dot-separated segments, such as `acme.oncall`. Each segment starts with a lowercase letter and may contain lowercase letters, digits, underscores and hyphens.
- Use three numeric version components, such as `1.0.1`, without a leading `v` or a fourth component. Choose one channel per catalog entry from `email`, `sms`, `voice`, `im` and `webhook`.
- For SMS or voice, remove the fixed group and adapt the recipient schema, content mode and form. The [integration example](https://github.com/ThingsPanel/thingspanel-backend-community/blob/v1.4.8/notification-adapters/cmd/notifyctl/integration.sh) includes a phone template.

## 2. Describe the form and sign the packages

The manifest defines types, options and secret fields. The catalog entry describes the listing and recipient selection. Match the ID, version and channel across both files. Here `default` refers to the group bound to the account. The platform uses `ui.simulation` to label delivery records. Your plugin must also prevent external calls in simulation mode.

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

Expect `submission.json` and two digest-named ZIP files. For closed-source distribution, submit the complete `submission/` directory and independently verify `publisher.pub`. **Never share the entire working directory.** It includes a private key. These keys are for practice only. Store your production publisher key securely and reuse it across releases.

Use `ui.configFields` for labels and ordering, `showWhen` for conditional visibility and `ui.templates.configField` for an array of allowed template IDs. Implement `sdk.BindingValidator` or `sdk.GenericReceiptQuerier` before enabling `ui.validateBinding` or `ui.queryReceipt`. Match receipt capabilities to `delivery_receipts`.

## 3. Rehearse marketplace publication

Use a second temporary key to act as the operator of an isolated catalog. Production installations will not trust this test key.

```bash
mkdir catalog
./notifyctl keygen -key test-root
./notifyctl publish -key test-root -dir "$PWD/catalog" \
  -submission submission -publisher publisher.pub -id example.robot@1.0.0
./notifyctl verify -key test-root.pub -dir "$PWD/catalog"
```

On Linux AMD64 or ARM64 expect `example.robot 1.0.0`. The tool filters by host OS and architecture. A successful exit with no output on macOS does not confirm Linux package verification. Check the ID and version on the target Linux platform.

### Connect a test installation

Use a separate initialized v1.4.8 installation with its own database and volumes. Start in the temporary directory from the previous step and replace the installation path below. Preserve any existing Compose overrides and apply this file last.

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

Never replace the production trust root. For automated regression tests, run `bash cmd/notifyctl/integration.sh` from `notification-adapters` on an isolated Docker host with Python 3, OpenSSL and the Docker CLI. It uses the Docker socket and tests installation, upgrade, rollback, revocation and removal. Follow the browser checks below separately.

## 4. Test an alarm in the browser

1. As platform administrator, open **Resource Center → Plugins → Notifications → Available**. Install `Offline simulation`. Check the local listing for `example.robot`, its version and health.
2. Open its configuration, grant the test tenant access and configure a channel. Name it, select `simulate`, enter `test-secret`, validate and save. Reopen the channel and enable it.
3. In the tenant notification center, create a policy for this channel and its fixed group. Use a test device with a numeric water level. Set an alarm above 5 meters and bind both trigger and recovery to the policy.
4. Report 3, 6 and 4 meters in order. Wait for the normal, active and cleared states respectively. Open notification records and expand delivery details by recipient.
5. Expect two simulated deliveries with one accepted attempt each. The example returns `simulated-<delivery ID>` as the provider message ID. Replaying the same event should produce no extra sends. Simulation does not establish real delivery.

## 5. Submit for production review

Give the [marketplace](https://r.thingspanel.cn/marketplace/plugins?category=notification) maintainers the signed submission, usage instructions, supported versions, outbound domains, data use and test results for both architectures. Verify the public key separately. Reviewers should check binary behavior, credential handling, simulation and upgrade compatibility. Exclude test keys and customer data.

Operators use the approved public key, ID and version with the [publication tools](https://github.com/ThingsPanel/thingspanel-backend-community/blob/v1.4.8/notification-adapters/cmd/notifyctl/README.md). Upload digest-named packages before atomically replacing `catalog.json` and preserve increasing revisions. Verify the published catalog with the official public key.

```bash
"$TP_DEMO_DIR/notifyctl" verify -key "$TP_ADAPTERS/catalog/catalog-root.pub" \
  -dir https://r.thingspanel.cn/downloads/notification/catalog/
```

Before upgrading or rolling back, resolve in-flight deliveries and pending receipt queries. Before uninstalling from the local list, unbind policies, disable accounts and revoke tenant access.

Renew the catalog before expiry. The official service renews daily with a 30-day validity period. Renewal preserves the root public key and does not require developers to rebuild. Publish upgrades under new versions and preserve account, recipient and content compatibility. Operators can use `withdraw` to prevent new installs or `revoke` to remove runtime routes and block restoration. Assess active alarm policies first.

## Troubleshooting

| Symptom | Checks |
| --- | --- |
| Missing listing | Check platform version, catalog URL, signature expiry, CPU architecture and withdrawal status. |
| Catalog returns 403 | Check frontend and backend versions. Use a platform administrator for installation. |
| Installation returns 503 | Run `docker compose logs --tail=100 notification-manager notification-gateway notification-core`. Identify the failing download, signature, Docker network or startup step. Avoid global network cleanup. |
| Validation fails | Confirm the selected option, required secret and server-side constraints. |
| No notification | Check tenant access, channel state, policy binding and the alarm event. Inspect the request and expand the recipient details. |

Administrators can query `GET /api/v2/notification-plugin-catalog?progress=1`. The `routed` stage confirms gateway readiness. Check the installation response and local registration as well.
