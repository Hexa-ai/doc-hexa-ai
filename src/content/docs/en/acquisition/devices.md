---
title: "Device settings"
description: "Connection settings and address syntax for each Data-Plug protocol: Modbus TCP and RTU, Siemens S7, OPC UA and BACnet."
sidebar:
  order: 4
---

Each Data-Plug device holds the connection settings of its protocol, and each of its variables holds an address whose form also depends on the protocol. Use this page as a reference when you create a device or enter addresses.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- The device connected to the controller, over the network or through a serial port.
- The device's information: IP address, port, identifier, address table.

## Settings common to all devices

These settings are entered in the **New device** window at creation, then changed in the device's **Settings** panel:

**1\. Protocol** — chosen first in the **New device** window. It cannot be changed afterwards: the **Settings** panel only shows it in its title (e.g. "OPC-UA device settings").

**2\. Name** — the device name: unaccented letters, digits and `_`, 80 characters at most. It prefixes the name of all its variables (`Chaufferie_PLC.Temp_Depart`).

**3\. Enabled** — **Settings** panel only. Turn it off to stop reading the device without deleting it.

**4\. Default interval** — read period of the variables, from 100 ms to 24 h (e.g. `500ms`, `5s`, `1min`). Default `5s`. A variable can have its own period: the **Acquisition** setting of its detail panel.

**5\. Timeout (ms)** — how long to wait for a response, from 50 ms to 10 min. Default 1000 ms.

In the **Settings** panel, **Cadences in use** then lists the read periods used by the device's variables, with their count.

Finally, under **Connection**, come the protocol-specific settings, described below.

The creation window looks like this.

![HAI-OS New device window: protocol choice, Name field, Default interval and Timeout, Modbus TCP connection settings, Create device button](../../acquisition/devices-1.png)

## Entering an address

In a variable's detail panel, **Value source** section, you can:

- **Type it directly**: type the address in its short form (e.g. `HR100`, `DB1.R4`);
- **…or build it**: compose it field by field in the **Address assistant**.

The assistant explains in plain words what the address will read, for example "Holding registers 100–101 (function 3), read as FLOAT32 with byte order ABCD". Click **Apply address** to use it.

![Address assistant for a Modbus variable: address typed directly, or register kind and address, then explanation of the result and Apply address button](../../acquisition/devices-2.png)

## Modbus TCP

**1\. Transport** — **TCP (Ethernet)**.

**2\. Host** — IP address of the device (e.g. `192.168.1.10`).

**3\. Port** — default `502`.

**4\. Unit / slave ID** — from 0 to 255, default `1`.

## Modbus RTU

**1\. Transport** — **RTU (serial)**.

**2\. Serial port** — the list offers the controller's serial ports that are not already in use.

**3\. Baud rate** — from 1200 to 115200, default `9600`. **Other…** lets you enter another speed.

**4\. Data bits** — `8` or `7`, default `8`.

**5\. Parity** — **None**, **Even** or **Odd**, default **None**.

**6\. Stop bits** — `1` or `2`, default `1`.

**7\. RS-485 direction control (RS-485 ports only)** — tick only on an RS-485 port that requires it.

**8\. Pause between requests (ms)** — delay between two requests on the line, default `0`.

**9\. Unit / slave ID** — from 0 to 255, default `1`.

The serial port pinout is described in the [Hardware guide](/en/hardware/product-guide/).

:::caution
A serial port can only serve one purpose: either a Data-Plug Modbus RTU device, or the **Modbus Gateway** page. The link settings (speed, bits, parity) entered here only apply to the Data-Plug.
:::

### Modbus addresses

A Modbus address combines a register type and a number, counted from 0:

| Entry | Register type | Access |
|---|---|---|
| `HR100` | **Holding register (4x)** — 16 bits | read / write |
| `IR5` | **Input register (3x)** — 16 bits | read only |
| `C3` | **Coil (0x)** — one bit | read / write |
| `DI7` | **Discrete input (1x)** — one bit | read only |

Classic numbering is also accepted: `40101` means holding register 100. It starts at 1, the protocol at 0: the assistant shows the conversion.

On a register, then choose the **Data type**:

| Type | Size |
|---|---|
| `INT16`, `UINT16` | 1 register |
| `INT32`, `UINT32`, `FLOAT32` | 2 registers |
| `INT64`, `UINT64`, `FLOAT64` | 4 registers |
| `BOOL` | one bit of a register (bit 0 to 15) |

For multi-register types, the **Byte order** sets the order of the bytes. The most common is **ABCD — big-endian**. If the value read makes no sense, try **CDAB — words swapped**.

## Siemens S7

**1\. Host** — IP address of the PLC (e.g. `192.168.1.20`).

**2\. Port** — default `102`.

**3\. Rack** — default `0`.

**4\. Slot** — default `1`.

**5\. Connection type** — **PD**, **OP** or **basic**, default **PD**.

**6\. PDU size** — `0` (automatic) or from 240 to 960, default `480`.

### S7 addresses

| Entry | Meaning |
|---|---|
| `DB1.R4` | Data block 1, 32-bit real at byte 4. |
| `DB1.X2.1` | Data block 1, byte 2, bit 1. |
| `DB2.S1.32` | Data block 2, 32-character string starting at byte 1. |
| `MW10` | Memory word at byte 10. |
| `I0.0` | Input 0.0. |
| `C5` | Counter 5. |

The available areas: **DB — Data block**, **I — Inputs**, **Q — Outputs**, **M — Memory (flags)**, **T — Timer**, **C — Counter**. Timers and counters are read as a 16-bit value, read only.

The types after the DB number: **X** (bit), **B** (byte), **W** (word), **I** (Int), **DW** (DWord), **DI** (DInt), **R** (Real), **LI** (LInt), **LR** (LReal), **S** (String), **C** (Char), **DT** (Date and time).

The `DB1.DBX2.1` form is also accepted. For `DBD`, `MD`, `ID` and `QD`, which can mean a DWord, a DInt or a Real, choose the exact type in **Type**.

:::note
S7 cannot list the PLC's variables: **Browse** is not available. Enter the absolute addresses, or import them from a CSV file.
:::

## OPC UA

**1\. Endpoint URL** — address of the server, in the form `opc.tcp://192.168.1.30:4840`.

**2\. Security policy** — **None**, **Basic256Sha256** or **Aes128_Sha256_RsaOaep**, default **None**.

**3\. Security mode** — **None**, **Sign** or **SignAndEncrypt**, default **None**.

**4\. Authentication** — **Anonymous**, **UserName** (with the **User name** field) or **Certificate**.

**5\. Acquisition mode** — **poll**: the controller reads the values at each period; **subscribe**: the server sends the changes, with a **Publish interval (ms)** (default 1000 ms).

**6\. Timestamp source** — the timestamp kept for each value: **gather** (time the controller read it, the default), **server** (server time) or **source** (time supplied by the data source).

<!-- TO VERIFY: the configurator shows no password field for UserName, although the engine reads one. Defect to fix before publication -->

### OPC UA certificates

With a security policy other than **None** or with **Certificate** authentication, the controller needs a client certificate. The device's **Settings** panel contains the **Certificates (OPC-UA)** management:

- **Generate on the box** creates a key pair on the controller (RSA 2048, 10 years). Download the certificate and give it to the server administrator. The private key never leaves the controller;
- **Import…** adds an existing certificate (PEM, DER, CRT or PFX/P12) and its private key.

The **Server certificate** field sets how the server is checked:

- **Accept (fingerprint recorded)**: the controller connects to any server and records the fingerprint of its certificate;
- **Strict: trusted certificates only**: the controller refuses any server whose certificate is not trusted. Prefer this in production.

![OPC UA device settings: Endpoint URL, security policy and mode, authentication, Server certificate and Client certificate choices, Generate on the box and Import buttons](../../acquisition/devices-3.png)

### Finding OPC UA servers

**Scan / add** also searches for OPC UA servers:

- fill in the **Server or LDS URL** to query a server or a discovery server;
- or tick **Scan a subnet (open OPC-UA ports)** and enter the **Subnet** and the **Ports** to try.

For each server found, the configurator lists its endpoints and suggests the most secure one. Click **Use** to select an endpoint, then **Add this device** or **Add and browse its variables**.

### OPC UA addresses

An OPC UA variable is identified by its NodeId:

| Entry | Meaning |
|---|---|
| `ns=2;s=Plant.Tank1.Level` | Namespace 2, string identifier. |
| `ns=3;i=1042` | Namespace 3, numeric identifier. |

The identifier types: **Numeric (i=)**, **String (s=)**, **GUID (g=)**, **Opaque (b=)**. The `ns=` part is optional for namespace 0.

The simplest way is to use **Browse**, which walks through the server and pre-fills the name, type and unit. The write permission of each node is read from the server on the first connection.

## BACnet (beta)

### BACnet/IP

**1\. Transport** — **ip**.

**2\. Device address** — IP address of the device (e.g. `192.168.1.40`).

**3\. Port** — default `47808`.

**4\. Device instance** — instance number of the device, from 0 to 4194302.

**5\. Box IP (network interface)** — the controller interface used to reach the device. The configurator recommends the interface on the same network as the device. All BACnet/IP devices share the same UDP port.

### BACnet/SC

BACnet/SC uses a secure WebSocket link (TLS 1.3, mutual certificates) to a hub. Devices are identified by their instance number, with no IP address.

**1\. Transport** — **sc**.

**2\. Device instance** — from 0 to 4194302.

**3\. Primary hub URL (wss://)** — address of the hub (e.g. `wss://192.168.1.10:47809`). A `ws://` address is refused.

**4\. Secondary hub URL (optional)** — backup hub.

**5\. Check the hub name against its certificate (SAN)** — ticked by default.

**6\. Node VMAC (optional)** — six hexadecimal bytes (e.g. `02:00:00:00:00:77`).

**7\. Heartbeat (s)**, **Connect timeout (s)**, **Max wait between reconnections (s)** — default 30 s, 10 s and 30 s.

**8\. Certificates** — client certificate, private key and hub certificate, uploaded and managed from this form. The private key is never sent back by the controller.

The state of the link (**Connected**, active hub, reconnections, last error) is shown in the **BACnet/SC link** panel.

### Finding BACnet devices

**Scan / add** searches for BACnet devices on the network (Who-Is request, devices answer with an I-Am):

1. Tick the **Interfaces to use**.
2. If needed, fill in the **Instances (from – to)**, **Specific addresses (optional)** or a **BBMD (foreign device)**.
3. Click **Scan the network**.
4. In the list of devices found, click **Add this device**, or **Add and browse its variables** to go straight on to reading its variables.

**Add manually** creates the device without a scan.

If no device answers, increase the **Wait time (s)** (up to 15 s for slow PLCs) and read the diagnostic shown under the list.

:::caution
Only tick the **4G / VPN** interface if the device really is on that side: otherwise the scan would go outside the site network.
:::

### BACnet addresses

A BACnet variable is identified by an object type followed by its instance number: `AI 12`, `AV 4`, `analog-value 4`.

| Abbreviation | Object type | Write |
|---|---|---|
| `AI`, `BI`, `MSI` | Analog / Binary / Multi-state input | read only |
| `AO`, `BO`, `MSO` | Analog / Binary / Multi-state output | possible |
| `AV`, `BV`, `MSV` | Analog / Binary / Multi-state value | possible |

## Memory variables

Memory variables belong to an **Internal** device. They live in the controller and are not read from any device: the logic, the equations, Node-RED and the portal read and write them. Tick **Retain** on a variable to keep its value after a restart.

## Troubleshooting

**The OPC UA server refuses the connection.** Check that the controller's client certificate has been trusted on the server side. In **Strict: trusted certificates only** mode, also check that the server certificate is trusted on the controller.

**The serial port does not appear in the list.** It is already used by another device or by the **Modbus Gateway** page. The message under the field shows which ports are taken and by what.

**A Modbus value makes no sense.** Check the register type (holding or input), the offset of 1 in classic numbering, then the byte order.
