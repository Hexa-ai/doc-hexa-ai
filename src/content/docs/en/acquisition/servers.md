---
title: "Modbus TCP and OPC UA servers"
description: "Expose Data-Plug variables to a SCADA system or a PLC: Modbus TCP server, exchange table, OPC UA server, accounts and writes."
sidebar:
  order: 8
---

The HAI-P200-4G can make Data-Plug variables available to your SCADA systems and PLCs, just as a PLC would: as a Modbus TCP server, an OPC UA server, or both. Clients read the controller's last known values, without polling your devices again.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- Variables configured in the Data-Plug (see [Configure acquisition](/en/acquisition/configuration/)).
- The client SCADA system or PLC on the same local network as the controller, or connected through [Tailscale](/en/network/tailscale-vpn/).

## Open the server settings

In **Data & Monitoring > Data-Plug**, click **Servers** (or **More > Servers** on a narrow screen). The window has five tabs:

| Tab | Content |
|---|---|
| **Modbus TCP** | Modbus TCP server and choice of exposed variables. |
| **OPC-UA** | OPC UA server, security, accounts and choice of exposed variables. |
| **MQTT JSON** | Output to an MQTT server (see [MQTT JSON](/en/integration/mqtt-json/)). |
| **Sparkplug B** | Sparkplug B output (see [Sparkplug B](/en/integration/sparkplug-b/)). |
| **Status** | Server state: listening, connected clients, requests, errors. |

The settings in this window are saved with its own **Save** button: the **Saved and applied.** message confirms that they are applied.

![Data-Plug Servers window, Modbus TCP tab: server activation, port, Unit ID, listen address and list of exposed variables](../../acquisition/servers-1.png)

:::danger
Writes received over Modbus or OPC UA are not a safety function. Never use a write received by these servers for a safety action.
:::

## Choose the listen address

Both servers have a **Listen address (IP)** field:

- **empty** (default setting): the server only listens on the local network interfaces, never on 4G;
- **an IP address** of the controller (e.g. `192.168.1.10`): the server only listens on this address. Separate several addresses with commas;
- **`0.0.0.0`**: all interfaces, 4G included. A warning is then displayed; **Back to LAN only** returns to the default setting.

Leave the field empty, unless you have a specific need.

:::caution
On all interfaces, the server can be reachable over 4G, and therefore from the Internet. Modbus TCP has no authentication: anyone who reaches it can read the values and, if writes are allowed, change them.
:::

## Open the port in the firewall

By default, the controller's firewall blocks the server ports, including on the local network. For a client on the local network to reach the server, add a rule in **Security > Firewall**, **Add a Firewall Rule** section (see [Firewall](/en/system/security/#3-the-firewall)):

**1\. Port** — `502` for Modbus TCP, `4840` for OPC UA (or the port you chose).

**2\. Protocol** — **tcp**.

**3\. Action** — **Allow**.

**4\. Direction** — **IN**.

**5\. Networks** — keep the local network.

The servers stay reachable without a rule through [Tailscale](/en/network/tailscale-vpn/).

<!-- TO VERIFY: default blocking of ports 502 and 4840 established by reading the code (firewall posture), not tried on a controller -->

## Choose the exposed variables

At the bottom of the **Modbus TCP** and **OPC-UA** tabs, the **Exposed points** list shows, for each variable, whether it is exposed (**Exposed**) and whether it can be written (**Writable**).

**Include new variables automatically** decides the default behavior:

- **ticked**: all variables are exposed, including those added to the Data-Plug later, except the ones you untick;
- **unticked**: only the ticked variables are exposed.

The **n of total exposed** counter shows how many variables are exposed. Use **Search…** to find a variable.

## Allow writes

Writes are disabled by default. For a client to write a variable, three conditions are required:

1. tick **Allow writes (then tick each point below)** in the server's tab;
2. tick the variable's **Writable** column in the **Exposed points** list;
3. the variable must have the **Control** setting enabled in its detail panel (see [Configure acquisition](/en/acquisition/configuration/)).

A calculated variable stays read-only.

## Modbus TCP server

In the **Modbus TCP** tab, tick **Enable the Modbus TCP server**, then:

**1\. Port** — `502` by default.

**2\. Unit ID** — from 0 to 255, `1` by default.

**3\. Max clients** — from 1 to 64 simultaneous connections, `8` by default.

**4\. 32-bit word order** — **Big (high word first)**, the default, or **Little (low word first)**. Applies to values on 2 or 4 registers.

**5\. Base address** — offset applied to the exchange table addresses, `0` by default.

**6\. Allowed client IPs** — limits access to certain addresses: an exact address or the start of an address ending with a dot (e.g. `192.168.1.`). Empty = all clients.

**7\. Quality / status register block** — adds a quality register for each exposed variable (see below).

### How variables are presented

Each variable takes a place in the bit table or in the register table, depending on its type:

| Variable type | Space used | Read when read-only as | Read when writable as |
|---|---|---|---|
| Boolean | 1 bit | discrete input (`1xxxx`) | coil (`0xxxx`) |
| 16-bit integer | 1 register | input register (`3xxxx`) | holding register (`4xxxx`) |
| 32-bit integer, 32-bit real | 2 registers | input register | holding register |
| 64-bit integer, 64-bit real | 4 registers | input register | holding register |
| Text | 16 registers by default (2 characters per register) | input register | holding register |

A scaled variable is exposed as a real. The server answers function codes 01 and 02 on the bit table, and 03 and 04 on the register table: a client that can only read holding registers therefore reads all the values.

### Quality registers

With **Quality / status register block**, each exposed variable has a quality register, starting at address `20000`:

| Value | Meaning |
|---|---|
| `0` | Good value. |
| `1` | No value received. |
| `2` | Link lost or stale value: the variable's register keeps the last known value. |
| `3` | Forced value. |

## Modbus exchange table

In the **Modbus TCP** tab, click **Modbus exchange table**. The table lists the address of each exposed variable: **Equipment**, **Point**, **Address (0-based)**, **Notation**, **Words**, access and **Word order**. This is the table to give to the SCADA integrator.

![Modbus exchange table: addresses of exposed variables, notation, number of words, CSV, Print, Import CSV and Reorganize buttons](../../acquisition/servers-2.png)

**Addresses are stable**: adding or removing a variable never moves the others. A removed variable keeps its reserved place and gets it back if it returns.

To impose an address, enter it in the **Address** column: it is pinned (padlock) and takes priority, and the other variables are placed around it. **release** makes it automatic again. Two pinned addresses that overlap are flagged, and saving is refused until the conflict is fixed.

**← Back** takes you back to the tab you came from. The table's buttons:

- **CSV** downloads the table; **Print** opens a printable version (allow pop-up windows);
- **Import CSV** reloads an exported table: a preview lists the changed, pinned, unchanged or unknown addresses before **Apply**. **Fix every address from the file** pins all the addresses in the file, to restore a table after a reorganization;
- **Reorganize** compacts all non-pinned addresses.

**Show all notations (one per function code)** shows, for each variable, its notation for each accepted function code.

**Reorganize** changes the addresses of non-pinned variables: every SCADA system and PLC that reads the controller must then be updated.

## OPC UA server

In the **OPC-UA** tab, tick **Enable the OPC-UA server**, then:

**1\. Port** — `4840` by default.

**2\. Endpoint name** — `HAI-P200-4G` by default.

**3\. Max sessions** — from 1 to 64, `8` by default.

**4\. Security policies** — accepted policies: **None**, **Basic128Rsa15**, **Basic256**, **Basic256Sha256** (default), **Aes128_Sha256_RsaOaep**, **Aes256_Sha256_RsaPss**. **Basic128Rsa15** and **Basic256** are marked **obsolete**: only enable them for old clients.

**5\. Message modes** — **None**, **Sign**, **SignAndEncrypt** (default).

**6\. Identity tokens** — how clients identify themselves: **Anonymous**, **User / password** (default), **Client certificate**.

**7\. Anonymous may write (off: read only)** — unticked by default: an anonymous client can only read.

**8\. Auto-accept unknown client certificates** — unticked by default.

An **Unsecured connection: only for an isolated network** message is displayed if you allow a connection without security.

### User accounts

With **User / password**, add the allowed accounts with **Add user**: **Name**, **Password** and the **may write** box to allow this account to write. A password already saved is not displayed again (**password kept**).

### Server certificate

The certificate block of the **OPC-UA** tab manages the server certificate and the trusted client certificates. The **Status** tab shows in how many days the server certificate expires.

### How variables are presented

Variables appear in the `Objects/HAI-P200-4G/<Équipement>/<Variable>` tree, with NodeIds of the form `ns=2;s=<Équipement>/<Variable>`. The description of each node repeats the variable's description followed by its unit in square brackets (e.g. `[°C]`).

The StatusCode of each value reflects its quality: **Good**, **UncertainLastUsableValue** if the link is lost or the value is stale, **BadWaitingForInitialData** if no value has been received yet.

## Monitor the server state

The **Status** tab shows, for each server: **Listening** (listen addresses), **Clients** or **Sessions**, **Requests**, **Errors**, **Writes**, **Last client** and, for OPC UA, **Auth failures** and **Nodes**.

The same information exists as variables in the configurator's **System** device: `ModbusServer.Running`, `ModbusServer.Clients`, `OpcUaServer.Sessions`… You can historize them or create alarms from them.

## Troubleshooting

**The client cannot connect.** Check in **Status** that the server is listening (**Listening**) on the expected address, then that the port is open in **Security > Firewall**. For Modbus TCP, also check **Allowed client IPs**.

**A write is refused.** Check the three conditions: **Allow writes**, the **Writable** column and the variable's **Control** setting. In OPC UA, also check that the account has the **may write** box ticked.

**The addresses read no longer match.** A reorganization may have taken place: export the exchange table and compare it with the SCADA system's one.
