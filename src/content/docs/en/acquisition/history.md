---
title: "Data history"
description: "Choose what the HAI-P200-4G records for each variable, what goes to myHexa, how long data is kept and where it is stored."
sidebar:
  order: 7
---

The Data-Plug records the history of your variables on the HAI-P200-4G. A single setting per variable decides both what the controller keeps and what it sends to the myHexa portal. This page explains how to choose this setting, and how the controller keeps the data.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- Variables configured in the Data-Plug (see [Configure acquisition](/en/acquisition/configuration/)).

## What the controller records

A variable's **History** setting only concerns recording. Live values, alarms and logic always use the value read, at the device's polling rate, whatever this setting.

The controller keeps two kinds of data:

- **detailed values**, as recorded according to each variable's setting: kept for 30 days by default;
- **per-minute, per-hour and per-day averages**, calculated automatically: per-minute averages are kept for 365 days, per-hour and per-day averages with no time limit.

The [Data-Explorer](/en/monitoring/data-explorer/) reads this data directly on the controller, without an Internet connection.

## Choose the recording mode

The recording mode is set in the variable's detail panel, in the **History** setting. There are four modes:

| Mode | What is recorded | For which variables |
|---|---|---|
| **Off** | Nothing. | Variables only useful live. |
| **On change** | A value when it has changed by more than a threshold, at most once per minimum period. | Most measurements, states, alarms. |
| **Periodic** | One value per period: last value, average, minimum or maximum over the period. | Measurements to track at a fixed interval. |
| **On event** | A value on each rising edge of a condition (change from false to true). | Readings at a precise moment: end of cycle, start of batch. |

The **History** setting looks like this in the detail panel.

![History setting of a Boolean variable in the detail panel: On change mode, minimum period, refresh and Record only if box](../../acquisition/history-1.png)

A new variable is in **On change** by default: at most one value every 10 seconds for a numeric value, on every change for a Boolean, a text, a state, an alarm, an internal or calculated variable.

### On change mode settings

**1\. Minimum period (s)** — minimum delay between two recorded values. 10 s by default for a numeric value, 0 for a Boolean. This field does not exist for a text.

**2\. Record when the value changes by more than (unit)** — change threshold, in the variable's unit. This field only appears for a numeric measurement or counter read from a device: it is absent for a Boolean, a text, a variable in the **State** or **Alarm** category, and an internal or calculated variable, which are recorded on every change. For the others: a value is only recorded if it differs from the last recorded value by more than this threshold. For example `0.5` for a temperature in °C. `0` records every change.

**3\. Refresh (s, 0 = never)** — records the value at least at this rate, even if it does not change. This delay must be greater than or equal to the minimum period.

### Periodic mode settings

**1\. Period (s)** — one value per period; `0` records on every read.

**2\. Value kept** — value kept over the period: **Last**, **Average**, **Minimum** or **Maximum**. Like the change threshold, this choice only appears for a numeric measurement or counter read from a device.

### On event mode setting

**Trigger** — Boolean expression (a single Boolean variable is enough, e.g. `Solar.WakeUp`). A value is recorded on each change from false to true, and nothing on the change from true to false. To record when `x` goes back to false, write `NOT x`.

Variables that have exactly the same trigger are recorded at the same instant, with the same timestamp. Nothing is recorded between two events, and a trigger that is already true at start-up does not count as an edge.

### Record under a condition

In all modes except **Off**, the **Record only if** box limits recording to a condition, e.g. `Line1.Running AND GVL.BatchActive`:

- as long as the condition is false, nothing is recorded or sent to the portal;
- when it becomes true, a first value is recorded immediately;
- when it becomes false again, a last value closes the series.

The condition is written in Structured Text or in Ladder. It has no effect on live values, logic and alarms.

### Special cases

- **Text**: one value on each change, 255 characters at most (the rest is cut off and flagged). Refresh is possible; there is no threshold and no average. Texts are viewed in the Data-Explorer's **Table** view.
- **Date**: recorded as a real date (UTC) on each change, displayed in local time in the Data-Explorer's **Table** view and in the CSV export.
- **Array**: tick the cells to record in the variable's **Array** section.
- **Private logic variables**: a variable internal to a program that is not published cannot be historized. Publish it to record its history.

## Send the history to myHexa

Live values are always visible in myHexa. To also send a variable's history to the portal, tick **Send history to myHexa** in the **myHexa and reports** section of its detail panel.

The history sent follows the same **History** setting as the local history: a variable in **Off** sends nothing.

The number of variables sent is limited by the myHexa portal: 100 by default. The **Portal: n / max** counter shows where you stand. For an array variable, each ticked cell counts.

:::caution
Beyond the portal limit, the controller refuses to apply the configuration. Untick **Send history to myHexa** on some variables before saving.
:::

## Set several variables at once

Select the rows in the table: the **Bulk edit** panel offers the **History** setting for the whole selection. **Leave unchanged** leaves each variable's setting as it is. Variables for which the setting is not possible are skipped and counted.

The table's **History** column sums up each variable's setting: **Δ** for **On change**, the period for **Periodic**, **P** when the history is sent to the portal.

## General history settings

Open **More > History settings**:

**1\. Write to disk every (min)** — from 5 to 15 minutes, 15 by default. Values are grouped in memory and then written to disk at this frequency. A long period spares the flash memory; a power cut loses at most one period.

**2\. Keep detailed data (days)** — retention time for detailed values, 30 days by default. `0` = no time limit.

**3\. Disk quota (MB)** — maximum space for the history. `0` = 30% of the partition where it is stored.

**4\. Portal limit (variables)** — maximum number of variables sent to the portal. This limit is set by myHexa; it is shown for information.

Click **Apply**, then **Save**.

![History settings window: disk write frequency, detailed data retention time, disk quota and portal limit](../../acquisition/history-2.png)

When the quota is reached, the controller deletes the oldest data in this order: detailed values, per-minute averages, events and texts, per-hour averages. Per-day averages are never deleted by the quota.

## Where the history is stored

The location is chosen when the controller starts:

- if a microSD card is present and mounted, the history is recorded on the card;
- otherwise, it is recorded in the internal memory.

:::caution
The history is never copied from one location to the other. If you insert or remove the microSD card, new values are recorded in the new location from the next start-up, and the history from the old location is no longer shown in the Data-Explorer.
:::

## Export the data

To get the history into a spreadsheet, use the **Export CSV** button of the [Data-Explorer](/en/monitoring/data-explorer/): it downloads the period displayed.

## Troubleshooting

**A variable has no history in the Data-Explorer.** Check that its **History** setting is not **Off**, and that no **Record only if** condition stays false.

**The configuration is refused when saving.** If the **Portal: n / max** counter exceeds the limit, untick **Send history to myHexa** on some variables.

**The history from before a service visit has disappeared.** Check whether the microSD card was inserted or removed: the history stays on the medium where it was written.
