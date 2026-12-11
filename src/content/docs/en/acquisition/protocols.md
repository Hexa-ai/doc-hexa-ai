---
title: "Supported protocols"
description: "The industrial protocols the HAI-P200-4G Data-Plug can read and write: Modbus, S7, OPC UA and BACnet, and the outputs available."
sidebar:
  order: 2
---

The Data-Plug reads your devices directly, with no intermediate gateway, and all protocols are configured from the same HAI-OS page. This page lists what each protocol allows. Connection settings and address syntax are detailed in [Device settings](/en/acquisition/devices/).

## Acquisition protocols

| Protocol | Status | Link | Read | Write |
|---|---|---|---|---|
| Modbus TCP | Production | Ethernet | Holding registers, input registers, coils, discrete inputs | Holding registers and coils |
| Modbus RTU | Production | RS-232 / RS-485 serial ports | Same as Modbus TCP | Same as Modbus TCP |
| Siemens S7 | Production | Ethernet, S7comm over ISO-on-TCP | Data blocks, flags (merkers), inputs, outputs | Yes |
| OPC UA | Production | Ethernet, OPC UA client | Nodes, with server browsing (**Browse**) and subscriptions | Depending on the node's rights on the server |
| BACnet/IP and BACnet/SC | Beta | Ethernet | Analog, binary and multi-state objects, with device discovery | Yes |

In addition to field devices, an **Internal** device holds memory variables and calculated variables, which live in the controller. Node-RED, the logic and the portal can write them.

<!-- TO VERIFY: S7 — PLC families to list (S7-300/400/1200/1500 on the old page); the driver has only been tested on a simulator, not on a real PLC -->

The serial port pinout is described in the [Hardware guide](/en/hardware/product-guide/).

## Write to a device

By default, the Data-Plug only reads. A variable is only written if it is writable on the device and if its **Control** setting is enabled in the configurator. Writes can then come from an operator, the logic, an equation, a schedule, the myHexa portal or Node-RED. See [Equations and logic](/en/acquisition/logic/).

## Points to watch per protocol

**Siemens S7.** The controller uses neither S7comm-plus nor TLS. On an S7-1200 or S7-1500, enable PUT/GET access and disable optimized access on the data blocks to read. Variables are entered by their absolute address (e.g. `DB1.DBD0`): the PLC's symbol table is not read.

**OPC UA.** The controller connects anonymously, with a user name or with a certificate. It generates its own client certificate and lets you accept the server's one.

<!-- TO VERIFY: UserName authentication — the configurator does not show a password field (anomaly noted in SUIVI.md) -->

**BACnet.** BACnet/IP works on the local network, with optional registration with a BBMD to reach another subnet. BACnet/SC goes through a secure hub.

**Modbus RTU.** A serial port serves only one purpose: a Data-Plug Modbus RTU device, or the **Modbus Gateway** page.

## Towards your systems

The values read can be sent on to:

- the myHexa portal;
- an MQTT broker, in JSON or Sparkplug B format;
- a SCADA system or a PLC, through the controller's Modbus TCP and OPC UA servers ([Modbus TCP and OPC UA servers](/en/acquisition/servers/));
- Node-RED, through the internal MQTT broker.

The details are in [Data-Plug](/en/acquisition/data-plug/).

## Connected vendors

The controller does not depend on any vendor: any device that speaks Modbus, S7, OPC UA or BACnet can be connected. Among the brands already connected: Siemens, Schneider Electric, Wago, Beckhoff, Rockwell / Allen-Bradley, Omron, Mitsubishi, ABB, Phoenix Contact, Delta, Johnson Controls, Isma Controlli and CODESYS PLCs.
