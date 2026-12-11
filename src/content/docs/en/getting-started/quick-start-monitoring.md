---
title: "Monitoring quick start"
description: "Connect the HAI-P200-4G, read a first value from a PLC with the Data-Plug and follow it live in the Data-Explorer, in a few minutes."
sidebar:
  order: 2
---

This guide shows you how to connect the HAI-P200-4G, read a first value from a PLC and follow it live, in a few minutes. The example reads the level of a basin from a Modbus TCP PLC.

## Step 1: first connection

Out of the factory, the **Ethernet 1** port (`eth1`) has the static address `192.168.1.16`, mask `255.255.255.0`.

1. Connect your PC to the **Ethernet 1** port with a network cable. Give your PC an address on the same network, e.g. `192.168.1.5`.
2. In a browser, open `https://192.168.1.16`.
3. Log in with the factory credentials: **Username** `admin`, **Password** `hai1@`.
4. HAI-OS then asks you to choose your own administrator password.

Here is the HAI-OS login page.

![HAI-OS login page, with the Username and Password fields and the Log in button](../../../../assets/hai-os-login.png)

This step is described in detail in [First connection](/en/getting-started/first-connection/).

## Step 2: network connection

The controller needs Internet access to send e-mails, set its clock and transmit data to myHexa. Expand the **Connection** menu on the left:

- **Ethernet**: switch a port to DHCP or give it a static address on the plant network;
- **WiFi**: scan for a network and connect;
- **4G Modem**: with a SIM card, enter the **APN** and the **PIN** code;
- **VPN Tailscale**: attach the controller to your private network to access it remotely.

See [Ethernet, WiFi and 4G](/en/network/network-connections/) for details.

## Step 3: read your first value

1. Open **Data & Monitoring > Data-Plug**, **Variables** tab.
2. Click **Add device**. Choose **Modbus** as the **Protocol**, name the device (e.g. `Bassin_PLC`), then fill in:
   - **Transport**: **TCP (Ethernet)**;
   - **Host**: the IP address of the PLC, e.g. `192.168.1.50`;
   - **Port**: `502`;
   - **Unit / slave ID**: `1`, unless the PLC specifies otherwise.

   Click **Create device**.
3. Click **+ Variable**, choose **Acquisition point** and the `Bassin_PLC` device, then name the variable `NiveauBassin`.
4. In the variable's detail panel:
   - **Value source**: enter the address, e.g. `HR2` for holding register 2, and the **Format** `FLOAT32` (it uses registers 2 and 3);
   - **Identity**: enter the unit `m³`;
   - **Category**: choose **Measure**.
5. Click **Save**. **Save complete** confirms that the engine is applying the new configuration.
6. Click **Go online**: the value read is shown in the table, with the quality **OK**.

Here is the Data-Plug with the variable created.

![Data-Plug configurator: Modbus device Bassin_PLC on the left, NiveauBassin variable selected in the table, and its detail panel on the right with the unit m³, the address HR 2, the format and the Measure category](../../getting-started/quick-start-monitoring-1.png)

If the device stays **Not connected**, check the IP address, the port and the wiring. The addresses for each protocol are described in [Device settings](/en/acquisition/devices/).

## Step 4: follow the value in the Data-Explorer

1. Open **Data & Monitoring > Data-Explorer**.
2. Click **Live**.
3. In the **Curves** panel, click **Add a curve** and choose `NiveauBassin`.

The curve updates continuously, over a 10-minute window by default.

Here is the Data-Explorer in **Live** mode.

![Data-Explorer in Live mode: Curves panel with the NiveauBassin variable, and its curve over a sliding 10-minute window](../../getting-started/quick-start-monitoring-2.png)

The variable is also recorded in the controller's history: in **Historical** mode, you find its past values. See [Data history](/en/acquisition/history/).

## Next steps

Your HAI-P200-4G is up and running. Next, you can:

- create [alarms](/en/monitoring/alarms/) on your variables and be notified by e-mail or SMS;
- receive daily or weekly [PDF reports](/en/alerts/pdf-reports/);
- track your [production batches](/en/monitoring/batches/);
- send your data to your own systems with [webhooks](/en/integration/webhooks/) or [MQTT JSON](/en/integration/mqtt-json/).
