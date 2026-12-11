---
title: "Data-Plug"
description: "Understand the HAI-P200-4G Data-Plug: reading devices, calculations and logic, local history and sending data to your systems."
sidebar:
  order: 1
---

The Data-Plug is the acquisition engine of the HAI-P200-4G. It reads the values of your PLCs and field devices, scales them, runs your calculations and programs, stores the history on the controller and sends the data to myHexa and to your own systems. This page presents how it works and its vocabulary before moving on to configuration.

## Prerequisites

- A HAI-P200-4G with HAI-OS.

## The path of a value

Every value follows the same path through the controller:

1. **Reading**: the Data-Plug polls your devices (PLCs, meters, control units) using each one's protocol.
2. **Processing**: the raw value is scaled, then your equations and programs can use it to calculate new variables or drive outputs.
3. **History**: depending on each variable's setting, the value is stored on the controller.
4. **Distribution**: the value is sent to myHexa, to your MQTT servers, or made available to your supervisory systems.

The following diagram sums up this path.

<figure class="wide">

![Data-Plug diagram: field devices on the left, engine with scaling, calculations and logic in the middle, local history, then the myHexa, MQTT JSON, Sparkplug B, Modbus TCP server and OPC UA server outputs on the right](../../acquisition/data-plug-1-en.webp)

</figure>

## Devices and variables

The Data-Plug is organised in two levels:

- A **device** is an appliance read by the controller: a PLC, a meter, a BACnet control unit. It holds the connection settings (address, port, read rate).
- A **variable** is a value read on that device, or calculated by the controller. Each variable has a name, a unit, a category and a history setting.

A variable is identified by the name of its device followed by its own name, separated by a dot: `Chaudiere.Temp_Depart`. Two devices can therefore have a variable with the same name without confusion.

A variable can also exist without a field device: a **memory variable** (**New memory variable**) holds a value written by your calculations, your programs or an operator.

### Variable categories

The category states the nature of the value. It determines how the value is displayed and processed.

| Category | Use |
|---|---|
| **Measure** | Analog value tracked over time: temperature, flow, power. |
| **State** | On/off or operating mode: running, open, auto/manual. |
| **Alarm** | Raises an alert in myHexa when it becomes active. Level info, warning or error. |
| **Counter** | Totalizer that only ever increases: energy, volume, operating hours. |

## Input protocols

The Data-Plug reads the following protocols:

| Protocol | Use |
|---|---|
| Modbus TCP / RTU | Modbus over Ethernet or over a serial link (the controller's RS232 and RS485 ports). |
| Siemens S7 | S7-300, S7-400, S7-1200 and S7-1500 PLCs over ISO-on-TCP. |
| OPC UA | OPC UA client, with cyclic polling or subscription. |
| BACnet | BACnet/IP on the local network, or BACnet/SC through a secure hub (TLS). |

Each protocol is described in detail on the [Supported protocols](/en/acquisition/protocols/) page.

## Calculations and logic

The Data-Plug does more than read values. You can:

- create **calculated variables** from an equation (sum of flows, conversion, condition);
- write **programs** in Ladder or Structured Text (ST), run cyclically by the controller;
- **drive a writable variable** from an equation, for example a setpoint sent to a PLC;
- **write** or **force** a value by hand for a test or commissioning.

These functions are described in [Equations and logic](/en/acquisition/logic/).

## Local history

Each variable has a **History** setting that decides both what the controller stores and what is sent to myHexa:

- **Off**: nothing is stored;
- **On change**: a value is stored when it changes by more than a threshold, at most once per minimum period;
- **Periodic**: one value per period (last value, average, minimum or maximum);
- **On event**: one value on each rising edge of a condition (change from false to true).

The history is stored on the controller: you can view it in the [Data-Explorer](/en/monitoring/data-explorer/) without an Internet connection. Detailed values are kept for 30 days by default.

Live values, alarms and logic always use the value read, whatever the history setting.

The full setting is described in [Data history](/en/acquisition/history/).

:::note
The number of variables sent to the myHexa portal is limited by the portal. The configurator's **Portal: n / max** counter shows where you stand; beyond the limit, the controller refuses to apply the configuration.
:::

## Data outputs

Data-Plug values can be sent to several destinations at the same time:

| Destination | Principle | Page |
|---|---|---|
| myHexa | Live values when someone views the portal, history of the variables with **Send history to myHexa** ticked. | [myHexa portal](/en/portal/) |
| MQTT JSON | Publishing in readable JSON to your MQTT server. | [MQTT JSON](/en/integration/mqtt-json/) |
| Sparkplug B | Publishing in Sparkplug B format, for example to Ignition. | [Sparkplug B](/en/integration/sparkplug-b/) |
| Modbus TCP server | The controller exposes its variables as Modbus registers to your supervisory systems and PLCs. | [Modbus TCP and OPC UA servers](/en/acquisition/servers/) |
| OPC UA server | The controller exposes its variables in an OPC UA address space. | [Modbus TCP and OPC UA servers](/en/acquisition/servers/) |
| Internal MQTT broker | Values are published on the controller's local broker for Node-RED and your applications. | [MQTT API](/en/integration/mqtt-api/) |

For the MQTT JSON and Sparkplug B outputs, a variable whose **History** setting is not **Off** is caught up after a connection loss: the missed values are sent again, in order. A variable set to **Off** is only sent live.

## Opening the Data-Plug

1. In the left-hand menu, open **Data & Monitoring > Data-Plug**.
2. The **Data-Plug configurator** page opens with two tabs:
   - **Variables**: your devices and their variables, as a table;
   - **Logic**: your Ladder and Structured Text programs.
3. The **Engine** button, at the top right, shows the state of the acquisition engine: green dot when it is running, red otherwise.

The configurator page looks like this.

<figure class="wide">

![HAI-OS Data-Plug configurator page: Variables, Logic and Batch tabs, Engine button, list of devices on the left and table of variables](../../acquisition/data-plug-2.png)

</figure>

Getting started with the table is described in [Configure acquisition](/en/acquisition/configuration/).

:::caution
If the page shows **The Telegraf engine is active: use the classic configurator.**, your controller is still running the old acquisition engine. The **Open the classic configurator** link opens the old configuration. <!-- TO VERIFY: what the customer should do in this case (contact support? switch from the Engine button?) -->
:::
