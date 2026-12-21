---
sidebar_position: 6
---

# Algorithm Center

In Community and Enterprise versions that include Algorithm Center, tenant administrators can turn numeric telemetry into new readings. For example, use three water level readings to forecast the next one.

## Install a free algorithm

1. Open **Resource Center → Algorithms → All algorithms**. If you start from the public catalog, verify the target platform address and sign in there.
2. Find **Linear trend forecast**, select **Install**, and check the **Local** list. Installation makes the algorithm available to this tenant. Computation starts only after configuration.
3. Paid listings are for reference only. Online purchase and installation are unavailable for these entries.

## Choose where to configure it

| Goal | Action | Effect |
| --- | --- | --- |
| Share defaults across devices | Open the template's Algorithms tab and add an algorithm | Existing and new devices linked to the template inherit its settings |
| Configure just one device | Add an algorithm under Device details → Algorithms | Only that device uses the configuration |
| Change settings or pause one device | Override or disable the inherited algorithm on that device | Other devices continue to follow the template |
| Remove the exception | Select Restore inheritance | The device drops its override and uses the current template settings |

Each template or device supports one configuration per algorithm. An override replaces all settings for that algorithm. Editing or removing the template default leaves independent device settings intact. Remove all bindings before uninstalling. Disabling a binding keeps it in place.

## Verify a forecast

1. Choose the trend forecast. Set the input to an actual numeric telemetry key such as `water_level`. Inputs cannot start with `algo_`.
2. Use an unused output key such as `algo_water_level_next`. Outputs must start with `algo_`. Set the sample count to 3, enable the algorithm, and save.
3. Send 10, 12 and 14 at equal intervals. Refresh the run log under **Device details → Algorithms**. Expect `algo_water_level_next = 16`.

Each device collects its own window of 3 to 100 samples. Once full, each new sample triggers one calculation. If no result appears, check the input key, numeric values, enabled status and sample count. Each device retains the latest 50 log entries.

| Free algorithm | Input | Result |
| --- | --- | --- |
| Moving average | 20, 22, 21 | Mean of 21 |
| Linear trend forecast | 10, 12, 14 | A line fitted by sample order predicts 16 |
| Anomaly detection | 19, 21, 25 | 1 when the latest value differs from the previous mean by more than three population standard deviations, otherwise 0 |

Results become telemetry. If a rule requires a field from the thing model, define a numeric output with the same key on the template before configuring the rule. Installation does not create alarms or send notifications.

## Integrate another algorithm

The built-in computation interface takes an ordered window of numeric readings and returns one number. Developers can register reviewed code with the Go SDK, rebuild and deploy the backend, then install the algorithm from the local catalog.

For external algorithms such as sktime models, decide how to handle sampling frequency, missing values, training data and the forecast horizon. Select a specific forecast step or encode class labels numerically before mapping the result to telemetry. The catalog does not run arbitrary uploaded Python packages.

### Optional local sktime example

Ask the platform operator to start the Python example on the backend host, set `TP_SKTIME_SOCKET` to its Unix socket path and restart the backend. The local catalog then lists `sktime-drift`. Install it and configure an input, output and window as above. See `docs/sktime/README.md` in the backend repository for deployment instructions.
