---
title: "Equations and logic"
description: "Calculate variables, drive outputs, write or force a value, and program the HAI-P200-4G in Ladder or Structured Text."
sidebar:
  order: 5
---

The Data-Plug does more than read values: it can calculate new variables, write to your devices and run programs, like a small PLC. This page presents these functions, from the simplest (an equation on a variable) to the most complete (a Ladder or Structured Text program).

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- Variables configured in the Data-Plug (see [Configure acquisition](/en/acquisition/configuration/)).

:::danger
The HAI-P200-4G is not a safety device for people or machines. Do not use its equations or programs for an emergency stop, an interlock or any other safety function: these functions must stay hard-wired or be handled by a dedicated safety device.
:::

## Choose the right tool

| Need | Tool | Where |
|---|---|---|
| Calculate a value from others (sum, conversion, condition) | Calculated variable | **Variables** tab |
| Reuse the same calculation on several variables | Function | **More > Functions** |
| Automatically write a setpoint or a command to a device | **Driven by equation** | Variable detail panel |
| Test an output by hand, during commissioning | **Write** or **Force** | **Value** column, in **Go online** mode |
| Chain steps, timers, a complete control logic | Ladder or Structured Text program | **Logic** tab |

All expressions are written in Structured Text (IEC 61131-3 standard).

## Create a calculated variable

1. In the **Variables** tab, click **+ Variable**.
2. Choose the **Calculated** type, the device it belongs to and the variable name, then click **Create variable**.
3. In the detail panel, write the expression in the **Equation** field, e.g. `Pompe1.Debit + Pompe2.Debit`.
4. Choose the **Execution** (see below).
5. Click **Save**.

While typing, start entering a variable name to get suggestions. The **Expand editor** button opens a larger editor, with line numbers, **Examples** and **Syntax help**: operators, comparisons, Boolean logic, mathematical functions, timers, edge detection and PID controller.

An expression can fit on one line, or form a small program that assigns the result with `RESULT := valeur;`.

![Detail panel of a calculated variable: Equation field with a Structured Text expression, Execution choice and result preview](../../acquisition/logic-1.png)

### Choose the execution

**On change (no period)** — the expression is recalculated each time one of its inputs changes.

**Cyclic, every** — the expression is recalculated only at this period, from 10 to 60,000 ms (100 ms recommended), and not on each input change. Timers (`ton`, `tof`), memories, the PID and heartbeat signals need a period.

**Task** — the expression is calculated on each cycle of a task from the **Logic** tab (see below).

## Create a function

A function groups a calculation you use on several variables, e.g. the conversion of an analog input.

1. Open **More > Functions**.
2. Click **New function**, at the bottom of the list on the left, and write the function in Structured Text in the **Source** field:

```text
// Converts a raw analog input 0–27648 to a percentage.
FUNCTION Pourcentage : REAL
VAR_INPUT brut : REAL; END_VAR
  Pourcentage := brut / 27648.0 * 100.0;
END_FUNCTION
```

3. Test it in the **Try it** box, at the bottom of the window: enter a value for each parameter and read the result on the right. The box only appears when the function contains no error.
4. Use it in your equations: `Pourcentage(Cuve1.Niveau_Brut)`.
5. Click **Save** in the configurator: function changes only apply when you save.

Only the parameters are visible inside a function. It can call the built-in functions and other functions, but not itself. **Used by** lists the variables that use it: a function in use cannot be deleted.

**Export** and **Import** exchange the function library with another controller, as a `dataplug-functions.json` file.

## Drive a variable with an equation

With **Driven by equation**, the controller calculates a value and writes it to the device itself: a setpoint, a run command, a regulated output.

The variable must be writable and have the **Control** setting enabled. In its detail panel, click **Add** in the **Driven by equation** setting, then:

**1\. Value expression** — the expression that gives the value to write.

**2\. Enable condition** — Boolean condition that enables driving (e.g. `Marche_Auto AND Temp_T101 > 5`). Empty = always active.

**3\. When disabled** — what the output does when the condition is false: **Hold last value**, **Set to a fixed value** or **Stop writing**.

**4\. Bad input quality** — what the output does if a variable used in the expression is not read correctly (device offline, bad quality), instead of acting on a stale value.

**5\. Write protection** — **Write only on change**, **Deadband (±)** and **Minimum write interval**, to limit the number of writes.

While the variable is driven, the controller is the only one that writes it: manual writes from the portal and Node-RED are refused.

:::caution
Many devices store their holding registers in flash memory, which wears out after about 100,000 writes. Set **Minimum write interval** and **Write only on change** accordingly: the configurator shows the maximum number of writes per day.
:::

## Write or force a value

For a test or during commissioning, you can impose a value by hand:

1. Click **Go online**.
2. In the **Value** column, click the variable's **Write or force the value** pencil icon.
3. Enter the value: a switch for a Boolean, a field for a number.
4. Click:
   - **Write**: the value is sent once; the logic can rewrite it on the next cycle;
   - **Force**: the value is held, and the logic can no longer change it, until it is released. Confirm with **Confirm force**.

The force applies to every reader of the variable, and it is recorded under your name. It stays active as long as the page is open; the engine releases it at the latest 60 minutes after the page is closed. To release a forced variable, open the same window again and click **Release**.

The **n forced** badge in the button row shows the number of forced values. Click it to see the list, release one value (**Release**) or all of them (**Release all**).

![Write window of a Boolean variable in Go online mode: value switch and Write and Force buttons](../../acquisition/logic-2.png)

A text value cannot be forced, nor can a variable written by the logic, from the **Variables** tab. The controller accepts at most 32 forced values at the same time.

## Program in the Logic tab

The **Logic** tab, at the top right of the **Data-Plug configurator** page, opens the program editor. It is organized like PLC software:

| Item | Role |
|---|---|
| **Programs** | Programs in Ladder (LD) or Structured Text (ST). |
| **Global variables (GVL)** | Lists of variables shared between programs. |
| **Functions** | Calculations without memory: same inputs, same result. |
| **Function blocks (FB)** | Blocks with memory: timer, counter, edge detection. |
| **Types (DUT)** | Custom types and structures. |
| **Libraries** | Block libraries, including the **HAI_Io** system library (inputs, outputs, motors, valves, drives, thresholds). |
| **Tasks** | Execution order and period of the programs. |

<figure class="wide">

![Logic tab: project tree on the left (programs, global variable lists, functions, blocks), Ladder program open in the center, bar with Compile and Save](../../acquisition/logic-3.png)

</figure>

### Create a program

1. In the tree, right-click then **New program**, and choose **Ladder program (LD)** or **Structured Text program (ST)**.
2. Write the program. Data-Plug variables are used directly by their name (`Pompe1.Marche`).
3. Set its execution in **Runs**:
   - **In a task**: the program runs on each cycle of its task;
   - **Own period**: the program has its own period;
   - **Sub-program**: the program only runs when another one calls it with `call("Nom")`.
4. Click **Compile** to check the whole project without saving it. Errors and warnings appear in **Messages**.
5. Click **Save** (Ctrl S).

A Ladder program can be converted to Structured Text with **Convert to Structured Text…**. The Ladder is redrawn from the text when you go back to it. On a phone, Ladder can be viewed but not edited; ST programs stay editable.

### Organize the tasks

In **Tasks**, create a task with **New task**, set its period and drag the programs into it. The programs of a task run in the order of the list, as you wrote it. If a program reads a variable written by a program placed lower in the same task, it gets the value from the previous cycle: the compiler warns about it.

In online mode, each task shows its last cycle time, its maximum time and its **overruns**.

### Publish variables to the Data-Plug

All the variables of a global variable list (GVL) are automatically published to the Data-Plug under the name `NomDeLaListe.variable`. They appear in the **Variables** tab, where they are read-only: their declaration is edited in the **Logic** tab. You can then historize them, send them to myHexa or expose them through the servers, like any variable.

### Monitor the program online

The **Online** button shows the values read in the controller, about four times per second, directly in the Ladder or the program text. Editing is then locked: switch back to **Offline** to make changes.

Online, double-click a value (or right-click it) to write or force it. In this tab, the force window also offers a duration, **Expires in**: **Until released**, 1, 10, 30 or 60 minutes. The **F** badge stays visible on a forced value.

Errors that occur during execution are reported by the **n runtime errors** badge.

## Troubleshooting

**A calculated variable shows an error.** Check the variable names (the configurator reports **Unknown variable**) and divisions by zero. A text variable cannot be used in an equation.

**A timer or a PID does not work.** The execution is probably **On change**: switch it to **Cyclic** or to a task.

**The driven output is not written.** Check the **Enable condition**, the variable's **Control** setting and the quality of the variables used in the expression.
