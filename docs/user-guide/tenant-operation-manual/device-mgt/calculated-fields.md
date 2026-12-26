---
sidebar_position: 5
description: Preview a formula, apply it to selected devices, and aggregate results across nested groups.
---

# Calculated fields

A scale reports gross weight and empty container weight. The packing team needs net weight. Define the difference once on a Thing Model and each selected scale computes its own result from its readings. The same approach works for temperature differences, ratios and unit conversions.

This guide applies to versions with **Calculated fields**. The example uses three test scales. Use the names and identifiers from your own model.

## Calculate net weight

1. Open **Device Onboarding → [Thing Model](./device_template.md)**. Check that the model has two readable numeric telemetry fields or attributes with matching weight units. To apply the calculation, publish the model and bind devices to that version through a [device template](./device_config.md).
2. On the model card, add a calculated field and choose the difference between two values. You can also manage definitions in the model's calculated fields section.
3. Set **A** to gross weight and **B** to empty container weight. Check the suggested name, identifier and unit. For example, use Net weight, `tea_net_weight` and `kg`.
4. Select scale A for the preview. With a gross weight of 24 kg and a container weight of 6 kg, the result should be **18 kg**. If you see −18 kg, swap the inputs and check again. Manual sample values are for preview only.
5. Review the selected devices. Save a draft for later review or publish and apply the field to the three selected scales.

Matching units alone cannot determine the subtraction order. Select the correct measurement points when names or channels are ambiguous. Enable input reuse for the current model version to use the confirmed mapping next time. You can change or clear the inputs. Check them again after a version change, a unit change or a field replacement.

:::caution Check the device list before publishing again
Saving a draft leaves the active calculation unchanged. Republishing the same field replaces its scope. Devices you omit stop using it. Resolve unpublished model changes, missing device bindings or preview errors before publishing.
:::

## Check a device

Open a device in [Device Management](./device_management.md) and select **Calculated fields**. Check the value, input identifiers, units, substituted formula and validity.

| Output | Available results |
| --- | --- |
| Telemetry | Current value and matching timestamps from the past hour, recomputed with the current formula using up to 60 recent samples per input. Without matching timestamps you may see only the current value. |
| Read-only attribute | Current value only. The value cannot be written to the device. |

Historical samples require access to raw telemetry history and telemetry-only inputs. A formula that includes an attribute cannot reconstruct past values.

Device and group views refresh every 15 seconds. Telemetry older than five minutes is excluded from current calculations. Check for missing readings, stale timestamps and zero divisors. An online device may still have stale readings.

## Aggregate a workshop

In [Group Management](./group_management.md), open the workshop and select **Calculated fields**. Choose direct members or include all subgroups. Select a field from the same model and a statistic. Give the summary a name and save it to reuse it.

Three scales report net weights of 18, 12 and 24 kg. One belongs to two packing lines. Four memberships represent three distinct devices, so the sum is **54 kg with 3/3 valid**. If the last reading expires, the known subtotal is **30 kg with 2/3 valid**. The full total is unknown.

Sum additive quantities such as weight. Averages give each valid device equal weight. For an overall yield across lines of different sizes, divide the total accepted count by the total produced count. Adding percentages or averaging them equally can give misleading results.

## Choose a processing method

| Task | Method |
| --- | --- |
| Calculate differences, ratios, unit conversions or custom arithmetic from numeric inputs | Calculated fields |
| Parse encoded messages or clean data conditionally | Scripts |
| Notify a team or trigger equipment when a package is underweight | Node-RED rules |
| Detect anomalies or predict failures from historical data | [Algorithm Center](./algorithm-center.md) |

Availability depends on the installed version, configured services and account permissions.
