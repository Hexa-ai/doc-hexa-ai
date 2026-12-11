---
title: "Alarms"
description: "Create HAI-P200-4G alarms (faults, thresholds, counter increments), follow them live or in the history and find their cause."
sidebar:
  order: 3
---

The HAI-P200-4G monitors your variables and raises an alarm when a fault appears, when a measurement leaves its limits or when a counter advances too much or not enough. Alarms are set up in the Data-Plug and followed on the **Alarms** page, live or in the history, with a root cause analysis.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- The variables to monitor, declared in the Data-Plug (see [Configure acquisition](/en/acquisition/configuration/)).

## The three kinds of alarms

An alarm is always set on a variable, in the **Alarm** section of its detail panel. What the section offers depends on the variable's category:

| Variable category | Alarm offered | Example |
|---|---|---|
| **Alarm** | The variable itself is the alarm: active when it equals 1. | Pump fault reported by the PLC. |
| **Measure** (numeric value) | High and low thresholds: **Very high**, **High**, **Low**, **Very low**. | Oven temperature. |
| **Counter** | Increment over a calendar period: maximum and minimum. | Water consumption per day. |

Each alarm has a severity, which is shown as follows on the **Alarms** page:

| Severity set | Shown on the Alarms page |
|---|---|
| **error** | **Critical** |
| **warning** | **Warning** |
| **info** | **Info** |

:::danger
HAI-P200-4G alarms are for information only. They are not a safety function for people or machines: an emergency stop or an interlock must stay hard-wired or be handled by dedicated safety equipment.
:::

## Create an alarm on a fault

1. In **Data & Monitoring > Data-Plug**, select the fault variable.
2. In the detail panel, choose the **Alarm** category. The **Alarm** section appears.
3. Choose the **Alarm level**: **info**, **warning** or **error**.
4. For a Boolean variable, check **Negative logic** if the fault corresponds to the value 0 instead of 1.
5. Click **Save**.

The **Alarm** section follows the category: if you change the variable's category, the section disappears.

## Create thresholds on a measurement

Thresholds are added to a **Measure** category variable with a numeric value. They are not offered for a Boolean, a text, a date or a multi-element variable.

1. Select the measurement, then add the **Alarm** section in its detail panel.
2. In **Alarm thresholds**, check the levels you want, e.g. **Enable the high threshold**.
3. For each level, fill in the **Value**, the **Severity** and, if you wish, the **Message**. If left empty, the message is generated.
4. Set the two fields shared by the four levels:
   - **Hysteresis**: margin, in the measurement's unit, that the value must recover for the alarm to clear. `0` by default;
   - **Delay (s)**: time during which the limit must stay crossed before the alarm is raised. `0` by default.
5. Click **Apply**. The thresholds are saved to the box immediately, without going through the configurator's **Save** button. **Discard** does not undo them: to remove them, use **Remove**.

The levels must follow the order **Very low** < **Low** < **High** < **Very high**.

Each level creates an alarm variable named after the measurement followed by a suffix: `_HH` (very high), `_HI` (high), `_LO` (low), `_LL` (very low). For example, the high threshold of `Four.Temp` is called `Four.Temp_HI`. These names are listed under **Alarm variables:**.

Here is the **Alarm** section of a measurement with its thresholds.

![Data-Plug, detail panel of the Vent measurement, Alarm section: Very high, High, Low and Very low thresholds enabled with value, severity and message, hysteresis, delay, alarm variable names and Apply button](../../monitoring/alarms-1.png)

## Monitor a counter by period

On a **Counter** category variable, the **Alarm** section offers **Period increment alarm**. The increment is the sum of the counter's advances since the start of the current period. A counter reset counts as an advance equal to the new value.

**1\. Period** — **Minute**, **Hour**, **Day**, **Week** (Monday to Sunday) or **Month**, in the controller's local time. These are calendar periods, not sliding windows.

**2\. Max. increment** — the alarm is raised as soon as the period's increment exceeds this value. It clears when the period changes.

**3\. Min. increment** — checked only at the end of a complete period: the alarm is raised if the increment has not reached this value. Must be lower than the maximum.

**4\. Severity** and **Message** — as for thresholds.

Click **Apply**: like the thresholds, the alarm is saved immediately, without going through **Save**. The alarm variables created carry the suffixes `_IH` (maximum) and `_IL` (minimum).

## Enable, disable or condition an alarm

The **Activation** block of the **Alarm** section sets three things:

- **Alarm active**: **Always**, **Never** or **By expression**. An inactive alarm is not evaluated: no alarm, no event, no notification. If it was active, it ends and the history marks it **Disabled**.
- **Notifications active**: **Always**, **Never** or **By expression**. Without notifications, the alarm behaves normally on the **Alarms** page and in the history, but sends no e-mail, webhook or myHexa alert.
- **Compute the RCA for this alarm**: computes the root cause analysis when the alarm is raised. Unchecked: no computation, no attachment in notifications, no **Root cause** button.

With **By expression**, type a Boolean condition in Structured Text, e.g. `NOT GVL.WeekEnd AND Ligne1.Marche`: the alarm is only monitored while the line is running, outside weekends.

These settings are saved with the configurator's **Save** button, like the category and level of an alarm on a fault.

In the variables table, the **Activation** column flags an alarm that is disabled, has no notifications or is conditional.

To be notified of an alarm by e-mail, SMS or call, see [Notifications](/en/alerts/notifications/).

## Follow alarms

Open **Data & Monitoring > Alarms**, or click the bell at the top of the screen.

Here is the **Alarms** page in **Live** mode.

![HAI-OS Alarms page in Live mode: search bar and severity filters, an ongoing alarm with start, duration, severity, name, description and Actions column](../../monitoring/alarms-2.png)

### Live mode

**Live** mode shows ongoing alarms, updated live. An alarm leaves the list when it clears. The columns are **Start**, **End**, **Duration**, **Severity**, **Alarm**, **Description**, **Acknowledgement** and **Actions**. An ongoing alarm is marked **Ongoing** in the **End** column.

### History mode

**History** mode shows past alarms. Choose the period: **1 hour**, **24 hours**, **7 days**, **30 days** or **Period…** to enter a start and an end, then **Apply**.

The **Display** list offers two layouts:

| Display | Content |
|---|---|
| **By occurrence** | One row per alarm, with **Start**, **End** and **Duration**. An alarm still ongoing is marked **Ongoing**. |
| **Log** | One row per event: appearance (**Active**), clearing (**Cleared**) or suppression (**Suppressed**). |

If an alarm started before the beginning of the period, its duration is shown as a minimum ("before …").

Here is the **Alarms** page in **History** mode, **By occurrence** display.

![HAI-OS Alarms page in History mode, By occurrence display: table of past alarms with start, end, duration, severity, name and description, one ongoing alarm marked Ongoing](../../monitoring/alarms-4.png)

### Search, filter and export

- **Search an alarm…** filters by name or description.
- The severity filters hide or show **Critical**, **Warning** and **Info** alarms.
- **Export (CSV)** downloads the displayed rows.
- **Refresh** reloads the history.

Two labels can appear on a row: **Notification off** (the alarm notifies nobody) and **Disabled** (the alarm ended because it was disabled, not because the value returned to normal).

### Acknowledge an alarm

When a notification escalation is in progress for an active alarm, the **Acknowledge** button appears in the **Actions** column. Acknowledging stops the escalation. The **Acknowledgement** column then shows who acknowledged. See [Notifications](/en/alerts/notifications/) to set up escalation.

### View an alarm's photo

If a camera is associated, the **Photo** button shows the image taken by the camera when the alarm occurred. The photo arrives a few seconds after the alarm.

## Find the cause of an alarm

The **Root cause** button, in the **Actions** column, opens the root cause analysis of an alarm occurrence. The controller examines the 30 minutes before the alarm and ranks the 5 variables that changed the most, with their value and their **Impact**. Curves show how they evolved and when the alarm was raised.

Here is the **Root cause analysis** window.

![Root cause analysis window for the Vent_LO alarm: curves of the 30 minutes before the alarm with the Alarm marker, then table of variables with value and impact](../../monitoring/alarms-3.png)

The button does not appear if **Compute the RCA for this alarm** is unchecked for this alarm: the window then shows **Analysis disabled for this alarm.**

## Guest access

The **Alarms** page can be opened to guests (see [Guest access](/en/network/guest-access/)). A guest can view **Live** and **History** modes, the filters and the root cause analysis. They can also acknowledge an alarm.

## Troubleshooting

**A threshold alarm is not raised.** Check the **Delay (s)**: the limit must stay crossed for that whole duration. Also check that **Alarm active** is not set to **Never**, or that its expression is true.

**An alarm stays displayed although the value has returned.** The **Hysteresis** requires the value to come back inside the limit by that margin.

**The alarm appears but nobody is notified.** Check **Notifications active**, then the recipients in [Notifications](/en/alerts/notifications/).

**"Saved, but the engine did not take it yet"** after **Apply**. The thresholds are saved but the engine has not applied them yet. Check that the engine is running (**Engine** button on the Data-Plug page).

**"Result truncated: shorten the period."** The period contains too many events: choose a shorter period.
