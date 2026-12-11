---
title: "Configure acquisition"
description: "Get started with the Data-Plug configurator: add devices and variables, set up each variable, bulk edit, import a CSV file and save."
sidebar:
  order: 3
---

The Data-Plug configurator brings together on a single page all the devices read by the HAI-P200-4G and their variables, as a table. This page explains how to navigate it, add devices and variables, set up each variable and save the configuration to the controller.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- The connection information of your devices (IP address, port, identifier).

## Page layout

Open **Data & Monitoring > Data-Plug**. Three tabs at the top right give access to **Variables**, **Logic** (see [Logic](/en/acquisition/logic/)) and **Batch** (see [Batch management](/en/monitoring/batches/)). The **Variables** tab shows the configurator, split into three areas:

- **on the left, the list of devices** (**Devices**): click **All** to see all the variables, or click a device to show only its own. A dot shows the state of each device;
- **in the middle, the table of variables**: one row per variable;
- **on the right, the detail panel** (**Details**): all the settings of the selected variable.

Above these three areas, the row of buttons under the **Data-Plug configurator** title groups search, the add actions and saving.

<figure class="wide">

![Data-Plug configurator: Data-Plug configurator title and Variables, Logic and Batch tabs at the top, row of buttons from Search to Save below, list of devices on the left, table of variables in the middle](../../acquisition/configuration-1.png)

</figure>

From left to right:

| Button | Role |
|---|---|
| **Search…** | Filter the table on the name, address or unit. |
| **With logic** | Show only the variables used by the logic. |
| **Group : None** | Group the rows by device or by variable group. Only visible if the row has enough room; otherwise in the **More** menu. |
| **Scan / add** | Add a device, with a network search for BACnet and OPC UA. |
| **Browse** | Read the list of variables of an OPC UA or BACnet device. Only appears when such a device is selected in the left-hand list. |
| **+ Variable** | Create a variable. |
| **Servers** | Set up the controller's Modbus TCP and OPC UA servers and the MQTT JSON and Sparkplug B outputs. |
| **Schedules** | Manage schedules. |
| **More** | **Templates**, **History settings**, **Functions**, **Import CSV**, **Export CSV**, and the buttons that do not fit in the row. |
| **Go online** | Show live values in the table. |
| **Validate** | Have the engine check the configuration without saving it. |
| **Admin** | Your role: any account logged in to HAI-OS has full access to the configuration. |
| **Save** | Send the changes to the controller. |

The row adapts to the window width: when space runs short, some buttons move into the **More** menu, such as the **Group** choice (see below).

## Adding a device

1. Click **Add device** at the top of the list of devices, or **Scan / add** to search for the BACnet and OPC UA devices on the network.
2. Choose the **Protocol** and give the device a name (e.g. `Chaufferie_PLC`).
3. Fill in the connection settings, then click **Create device**.
4. Add its variables, then click **Save**.

A device name accepts unaccented letters, digits and `_`, with no spaces or hyphens. The description, on the other hand, accepts accented characters.

The settings of each protocol are described in detail in [Device settings](/en/acquisition/devices/).

To edit a device, select it in the list and click **Settings**, or double-click its name. Right-clicking a device offers **Edit** and **Duplicate**. A duplicated device is created disabled: check its connection before enabling it. To delete a device, use the **Delete device** icon in its settings.

:::caution
Before deleting a device, the configurator lists the equations, drives and programs that use its variables. These references will break: tick **I understand these references will break** only after you have fixed or accepted them.
:::

## Adding variables

There are three types of variables. Click **+ Variable**, choose the **Variable type**, then the device:

| Type | Use |
|---|---|
| **Acquisition point** | Value read on a device (register, node, DB…). The address, type and scaling are then set in the detail panel. |
| **Internal** | Value kept in the controller's memory, written by the logic, the equations or an operator. |
| **Calculated** | Result of a Structured Text expression, then written in the detail panel. |

The creation window looks like this.

![New variable window: choice of the Acquisition point, Internal or Calculated type, device and variable name](../../acquisition/configuration-2.png)

A variable name accepts unaccented letters, digits and `_`, and must not start with a digit. The dot is only used to form a group: `Pompe1.Marche` puts the variable `Marche` in the group `Pompe1`.

For a memory variable, you can also use the **New memory variable** row at the bottom of the table: name, **Type**, **Initial value** and **Retain** box. With **Retain**, the last value is saved to disk and restored at start-up; without it, the variable restarts from its initial value at each start-up.

### Reading a device's variables

For an OPC UA or BACnet device, the **Browse** button lists the variables the device exposes:

1. Select the device in the left-hand list: the **Browse** button appears in the row of buttons (or in the **More** menu).
2. Click **Browse**.
3. Tick the variables to add, or use the search.
4. Click **Add n variables**.

The name, type, unit and category are pre-filled and can still be edited in the table.

:::note
Modbus and S7 cannot list a device's variables. Enter the addresses by hand, or import your address table from a CSV file (see below).
:::

## The table of variables

Each row is one variable. The columns, from left to right:

| Column | Content |
|---|---|
| **Rep.** | Tick dot: the variable is included in the controller's reports (PDF, e-mail, CSV), with its curve and statistics. 10 variables at most; beyond that, use sending to the portal. |
| **Name** | Name of the variable. |
| **Status** | Icons for the variable's roles (see below). |
| **Address** | Address on the device. |
| **Type** | Data type. |
| **Unit** | Unit. |
| **Value** | Current value, in **Go online** mode. |
| **Category** | **Measure**, **State**, **Alarm** or **Counter**. |
| **Thresholds** | Configured alarm thresholds. |
| **Interval** | Read period, inherited from the device or specific to the variable. |
| **Control** | Writing allowed from outside. |
| **History** | History setting: Δ = on change, period = periodic, P = sent to the portal. |
| **Description** | Text shown in myHexa next to the value. |

Drag the edge of a header to change a column's width; double-click it to fit the content.

To move around the table:

- **Search**: the search field filters on the name, address and unit;
- **Column filters**: each header has its own filter; **Clear filters** clears them all;
- **Group**: groups the rows by device (**By device**) or by variable group (**By group**). Depending on the screen width, this choice is in the row of buttons or in the **More** menu;
- **With logic**: shows only the variables used by the logic (equations, programs, drives);
- **Show diagnostics**: shows the `_Diag` group of each device and the system variables.

With the keyboard: the arrow keys to move, **Enter** to edit a cell, **Space** to select a row, **Shift + click** for a range, **Ctrl + A** to select all.

### Live values

Click **Go online** to show the current values in the **Value** column. A **Quality** column then appears to its right and shows how reliable each value is:

| Quality | Meaning |
|---|---|
| **OK** | Value read normally. |
| **Stale** | Last known value: the link to the device is down, or the value has not been refreshed for more than 5 times its read period (10 s minimum). |
| **Bad** | The device answers, but reading this variable failed. Hover over the quality to read the engine's error message. |
| **No&nbsp;value** | No value received. |

The **Status** column shows one icon per role of the variable: **Acquired**, **Calculated**, **Logic**, **Alarm**, **Historized**, **Command**. The filter of this column (**All**, under the **Status** header) lets you show only the variables that carry certain icons: for example **Logic** to see only the variables used by the logic.

## Setting up a variable

Click a row to open its settings in the detail panel. The panel is split into sections:

| Section | Content |
|---|---|
| **Identity** | Name, description, unit. |
| **Value source** | Address on the device, data type (**Format**), byte order. An internal variable has no source. |
| **Category** | Category of the variable. |
| **myHexa and reports** | Sending the history to the myHexa portal and inclusion in reports. |

The detail panel looks like this.

![Detail panel of a Boolean Modbus variable: Identity, Value source and Category sections, with the categories not offered for a Boolean](../../acquisition/configuration-3.png)

### Category and description

Choose the category that matches the nature of the value: **Measure**, **State**, **Alarm** or **Counter**. Some categories are not offered depending on the type: a boolean or a text cannot be a measure, and a text can only be a state.

The **Description** is shown in myHexa next to the value.

### Scaling

Scaling converts the raw value read on the device:

```text
value = raw × factor + offset
```

For example, a register that returns `235` for 23.5 °C is set with a factor of `0.1` and an offset of `0`. Scaling only applies to numbers.

### Additional settings

Below the main sections, the panel lists the optional settings. An unused setting is marked **Not configured**: click **Add** to enable it. Only the settings possible for the variable are offered.

| Setting | Use |
|---|---|
| **Control** | Allow the variable to be written from outside, with min / max limits. |
| **Alarm** | Thresholds, alarms over a period, alarm level. This setting is offered with the **Alarm** category. |
| **History** | History recording mode. |
| **Acquisition** | Read period specific to the variable, instead of the device's. |
| **Scaling** | Factor and offset. |
| **OPC UA subscription** | Sampling, queue size and deadband of an OPC UA subscription. |
| **Driven by equation** | The controller writes the variable itself from an expression. |

To remove a section, click **Remove**: its settings return to their default values.

To go further:

- history: [Data history](/en/acquisition/history/);
- writing and driving by equation: [Equations and logic](/en/acquisition/logic/);
- alarms: [Alarms](/en/monitoring/alarms/);
- batches: [Batch management](/en/monitoring/batches/).

### Renaming a variable

When you rename a variable, the configurator automatically updates the expressions, programs and servers that use it. The **Rename** window lists these references before you confirm.

## Editing several variables at once

1. Select the rows (**Space**, **Shift + click**, or **Ctrl + A**).
2. The **Bulk edit** panel replaces the detail panel.
3. Fill in only the fields to change: **Category**, **Unit**, **Interval**, **Control**, **History**. A field left empty stays unchanged.
4. Click **Apply to selection**.

The panel shows how many rows each field affects. Settings that make no sense for a variable are ignored: a text has no unit, a calculated variable has no read period.

The **Remove rows** button deletes the selected rows. The deletion only takes effect after **Save**.

![Bulk edit panel for 5 variables: Interval, Activation, Unit, Category, Control, reports and History fields, Remove rows and Apply to selection buttons](../../acquisition/configuration-4.png)

## Groups and templates

### Variable groups

The dot in a variable name creates a group: `Pompe1.Marche`, `Pompe1.Defaut` and `Pompe1.Debit` form the group `Pompe1`. There is nothing else to create: the group exists as soon as a variable carries that prefix.

By default, the table does not show groups (**Group : None**). To see them:

1. Open the **More** menu (or, on a wide screen, the **Group : None** list in the row of buttons).
2. Choose **Group : By group**.
3. Each group appears under a header row, with its number of variables. Click the arrow to collapse or expand it.

The **Rename group** pencil icon, on the header row, renames all the variables of the group at once and updates the equations, drives and functions that use them.

:::note
Ladder and Structured Text programs are not rewritten when a group is renamed. Click **Validate** after renaming to check that they still work.
:::

### Structure templates

A template reproduces a group of variables on several identical devices (several pumps, several compressors):

1. Create and set up the group once (e.g. `Pompe1`).
2. Open **More > Templates**, then **Template from a group**, choose the group and name the template.
3. To create a new instance, choose the template, enter the **New instance name** (e.g. `Pompe2`) and the **Target device**.
4. Enter the addresses: **Offset from template addresses** shifts all the template's addresses, **Address per member** lets you enter each address.
5. Click **Create n variables**, then **Save**.

The members, types, units and descriptions are taken from the template. In equations, the group name is replaced with the name of the new instance.

## Importing and exporting CSV

### Exporting

**More > Export CSV** downloads the `dataplug-variables.csv` file. It contains the selected rows; otherwise the variables of the device shown; otherwise all the variables.

### Importing

The import adds or updates a device's variables from a file in the same format as the export:

1. Open **More > Import CSV**.
2. Choose the device in **Import into device**.
3. Choose the **Import mode**:
   - **Add only (existing names are left untouched)**;
   - **Add and update (existing names are updated)**.
4. Click **Choose a CSV file…**.
5. Check the preview: each row is marked **Add**, **Update**, **Unchanged** or **Error**, with the detail of the changed columns.
6. Click **Apply n rows**, then **Save**.

The separator (`;` or `,`) and the decimal separator (comma or dot) are detected automatically. A file saved by Excel as "ANSI" is accepted: in that case, check the accented characters in the preview.

:::tip
Click **Download CSV template** to get a sample file with valid rows for the protocol of the chosen device. It is the safest way to prepare a Modbus or S7 address table.
:::

Rows in error are ignored; the others are applied. Nothing is sent to the controller before **Save**.

## Saving the configuration

All your changes stay pending in the page until you save. Their number is shown next to the **Save** button.

1. Click **Validate** to have the engine check the configuration without sending it (optional).
2. Click **Save**. Saving runs in three steps: **Preparing and checking**, **Sending and applying by the engine**, **Reading the configuration back**.
3. At the end, **Save complete** confirms that the engine is applying the new configuration.

If the engine refuses the configuration, the **Save refused** window lists the errors. Click **Show** next to an error to select the variable concerned, fix it, then save again.

To discard all pending changes, click the **Discard** icon then **Discard changes**: the table returns to the last saved configuration.

:::caution
If the message **The box changed since you loaded it: reload before saving.** appears, someone else changed the configuration while you were working. Reload the page before saving: your pending changes will be lost.
:::

## Troubleshooting

**The Save button is greyed out.** No change is pending, a save is in progress, or your role does not allow saving. Hover over the button to see the reason.

**A device shows Not connected.** The link to the device is down or failing. Check the address, the port and the wiring, then the device's settings in **Settings**, with the help of [Device settings](/en/acquisition/devices/).

**A variable shows Bad quality.** The device is reachable but reading this variable fails. Hover over the quality to read the engine's error message, then check the variable's address and data type.

**Browse finds nothing.** Modbus and S7 cannot list variables: enter the addresses or import a CSV file. For OPC UA and BACnet, first check that the device is connected.
