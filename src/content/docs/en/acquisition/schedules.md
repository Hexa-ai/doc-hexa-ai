---
title: "Time schedules"
description: "Create time schedules on the HAI-P200-4G: weekly pattern, exceptions, public holidays, overrides and direct control of an output."
sidebar:
  order: 6
---

A schedule tells you at any moment whether you are "in schedule" or "out of schedule", based on a weekly pattern, exceptions and a calendar. Use it to control heating, lighting or a pump according to set hours. The calculation runs in the HAI-P200-4G: the schedule keeps working without an Internet connection or the portal.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- To control an output: a writable variable, with the **Control** setting enabled (see [Configure acquisition](/en/acquisition/configuration/)).

## How the schedule decides

The result of a schedule is always an **On** or **Off** state. When several rules apply at the same moment, the strongest one wins:

| Priority | Source | Role |
|---|---|---|
| 1 (strongest) | **override** | Temporary manual force, from 1 minute to 7 days. |
| 2 | **exception** | Replaces the weekly pattern on certain days. |
| 3 | Calendar (**calendar**) | Public holidays, leave, closures. |
| 4 | Weekly pattern (**weekly pattern**) | Usual hours, day by day. |

The calculation uses the controller's local time, daylight saving time changes included. The time zone is the one set in HAI-OS for the whole controller. If the controller's time is not synchronized, the schedule keeps running on its clock: a drift is possible, but not a stop.

## Create a schedule

1. In the button row, click **Schedules**. The **Time schedules** window opens.
2. Enter a name in **Schedule name**, then click **Create schedule**. The name starts with a letter, followed by letters, digits or `_`, 32 characters at most.
3. Fill in the weekly pattern, and if needed the exceptions and the calendar (see below).
4. Click **Save** in the configurator to create the schedule on the controller.

A new schedule, a rename or a change of outputs is only sent to the controller with the configurator's **Save**. Once the schedule is created, its hours are saved with the **Save** button of the **Time schedules** window, without restarting anything.

![Time schedules window: list of schedules on the left, state of the selected schedule, weekly pattern grid with time ranges](../../acquisition/schedules-1.png)

## Fill in the weekly pattern

The **Weekly pattern** tab shows a grid of 7 days of 24 hours. Each colored range is an "in schedule" period.

- **Create a range**: click in a column to create a one-hour range, or drag to choose its length (15-minute steps).
- **Edit a range**: click it to select it, then drag its edges. The Delete key erases it, and right-clicking opens its menu.
- **Enter with the keyboard**: **Add a range…** asks for the day, the start time and the end time.
- **Go faster**: **Workdays 8am–6pm** fills Monday to Friday from 08:00 to 18:00 and clears the weekend, replacing the week. **Copy day** copies a day: choose the source day, click the target days, then **Copy**. Right-clicking a range also offers **Copy to Monday–Friday** and **Copy to the whole week**.

A day has at most 16 ranges, which do not overlap. A range cannot cross midnight: split it in two, e.g. 22:00–24:00 on Monday and 00:00–06:00 on Tuesday.

## Add exceptions

An exception replaces the weekly pattern on the days concerned. In the **Exceptions** tab, click **Add an exception**:

**1\. Name (optional)** — free label, e.g. "Stocktaking".

**2\. Date type** — **A date**, **A date span** (a period), or **nth weekday of the month** (e.g. the first Monday of every month, the last Friday of December).

**3\. Priority** — from 1 (strongest) to 16. When two exceptions fall on the same day, the strongest one wins.

**4\. Effect** — **Off all day**, or **Replacement ranges** to enter the ranges for that day.

A schedule has at most 64 exceptions. An exception wins over the calendar: it can, for example, open for a few hours on a public holiday.

## Manage the calendar and public holidays

The **Calendar** tab groups public holidays, leave and closures. Each date or period is either out of schedule all day, or has replacement ranges.

- **Apply French public holidays**: the controller calculates French public holidays itself, for any year, including Easter, Ascension and Pentecost. These days are entirely out of schedule. Also tick **Alsace-Moselle** to add Good Friday and 26 December. The **Computed holidays** preview lists the dates of the year, with **Previous year** and **Next year**.
- **Entered dates**: add a date or a period with **Add**. School holidays are not calculated: enter them or import them.
- **Import iCal / CSV** and **Export CSV** exchange the calendar with a file, e.g. a leave calendar exported from a diary.
- **Valid until**: date until which the entered calendar is valid. Once this date has passed, the schedule shows **Calendar expired: holidays are no longer applied**. Remember to add the dates for the following year. Calculated public holidays never expire.

The calendar has at most 1,500 dates.

## Control an output

A schedule can write a Data-Plug variable directly, e.g. the run command of a lighting circuit:

1. In the **Time schedules** window, open **Settings**.
2. In **Outputs**, choose the variable in **Add an output…**. Only writable variables are offered.
3. Click **Save** in the configurator.

The controller writes `1` (true) on entering the schedule and `0` (false) on leaving it. It only writes when the state changes, as well as at start-up and after the device reconnects. A failed write does not stop the schedule: it is counted in the `OutputErrors` variable (see below).

A variable can only have one writer. It cannot be the output of a schedule if a program, an equation (**Driven by equation**) or a calculation already writes it: the configurator refuses to save. To combine the hours with other conditions (a fault, a temperature), read the schedule state in a program or an equation, instead of using a direct output.

:::tip
Example equation for running a pump: `Schedules.Chauffage.Active AND NOT Pompe1.Defaut`. See [Equations and logic](/en/acquisition/logic/).
:::

## Read the state of a schedule

Each schedule publishes read-only variables under the virtual device **Schedules**, visible in the device list. Use them like any variable: in an equation, a program, the history or an alarm.

| Variable | Content |
|---|---|
| `Schedules.<Nom>.Active` | True when in schedule. |
| `Schedules.<Nom>.Source` | Rule deciding at the moment, as a numeric code. |
| `Schedules.<Nom>.SourceText` | The same rule as text: `week`, `exception`, `calendar` or `override`. |
| `Schedules.<Nom>.NextChange` | Date of the next state change. |
| `Schedules.<Nom>.RemainingMin` | Minutes left before this change, `-1` if none is planned. |
| `Schedules.<Nom>.OverrideActive` | True during an override. |
| `Schedules.<Nom>.OverrideEnd` | End of the current override. |
| `Schedules.<Nom>.Version` | Number of the saved version. |
| `Schedules.<Nom>.CalendarValidUntil` | End-of-validity date of the entered calendar. |
| `Schedules.<Nom>.OutputErrors` | Number of failed output writes. |
| `Schedules.<Nom>.OutputLastError` | Text of the last write error. |

The top of the **Time schedules** window shows the same information: **Schedule state**, **Source**, **Next change** and **Time left**.

## Temporarily force a schedule

An override imposes a state for a chosen duration, without changing the hours. Example: extend the heating for a late meeting.

1. Open the schedule in **Time schedules**.
2. In **Force for**, choose the duration: **1 hour**, **4 hours**, **8 hours**, **24 hours** or **7 days**.
3. Click **Force on** or **Force off**.

The override wins over all other rules. It is logged and survives a restart of the controller. The **Override … in progress** banner shows the time left. Click **Cancel override** to stop it before the end.

## Go back to a previous version

The **History** button, at the bottom of the window, lists the saved versions of the schedule (the last 20). Click **Restore** to go back to one of them: the restore creates a new version.

**Discard changes** cancels unsaved changes.

## Choose where the schedule is edited from

In **Settings**, **Edit mode** decides who can edit the hours:

- **Local (box)**: only from the controller;
- **Portal**: only from the myHexa portal;
- **Both**: from both sides; the last change wins.

<!-- TO VERIFY: the controller accepts changes coming from the portal (Remote management enabled), but does the schedule editing screen exist in myHexa? -->

In **Portal** mode, editing is disabled on the controller. The mode itself can only be changed from the controller.

## Delete a schedule

Select the schedule, click **Delete** and confirm, then click **Save** in the configurator.

:::caution
Deleting a schedule also deletes its hours and its version history. A schedule recreated under the same name starts empty.
:::

## Troubleshooting

**The output is not written.** Check that the variable is writable and that its **Control** setting is enabled. Check `Schedules.<Nom>.OutputLastError`.

**The configurator refuses to save the output.** The variable is already written by a program, an equation or a calculation. Remove it from the outputs and read `Schedules.<Nom>.Active` in the logic.

**The schedule does not respect a public holiday.** Check that **Apply French public holidays** is ticked, and that no exception opens that day.

**Leave is no longer applied.** The calendar has expired: the **Valid until** date has passed. Add the dates for the new period.

**The hours are offset by one hour.** Check the time zone and the time synchronization of the controller.
