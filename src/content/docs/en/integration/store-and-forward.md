---
title: "Store & Forward"
description: "Send HAI-P200-4G data to an MQTT broker without losing any: choice of connector, variables sent, catch-up after an outage, and TLS."
sidebar:
  order: 1
---

The HAI-P200-4G stores its data locally (Store), then sends it to your MQTT broker (Forward). If the link goes down, for example when the 4G network is lost, the values stay in the controller's history and are sent once the connection is back. This page explains this mechanism and the settings shared by the two output connectors, MQTT JSON and Sparkplug B.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- An MQTT broker reachable from the controller, with its address, port and credentials.
- Variables configured in the Data-Plug (see [Configure acquisition](/en/acquisition/configuration/)).

## Understanding the principle

**Store.** Local storage is the Data-Plug history: every variable whose **History** setting is not **Off** is recorded on the controller. See [Data history](/en/acquisition/history/).

**Forward.** An output connector publishes the selected variables to an MQTT broker. As long as the broker responds, values are sent live. After an outage, the connector reads back the controller's history and resends the missed values, in order.

Sending to the myHexa portal follows its own path, set by the **Send history to myHexa** checkbox of each variable. It does not depend on the output connector.

## Choosing the output connector

| Connector | Use it for | Catch-up after an outage |
|---|---|---|
| [MQTT JSON output](/en/integration/mqtt-json/) | One readable JSON message per variable, or one grouped message: Node-RED, database, in-house application | Yes, values marked `"replay": true` |
| [Sparkplug B output](/en/integration/sparkplug-b/) | The Sparkplug B 3.0 standard: Ignition and compatible platforms | Yes, metrics marked `is_historical` |

Only one connector runs at a time. Enabling one disables the other when you save.

## Enabling a connector

1. In the configurator's button row, click **Servers**.
2. Open the **MQTT JSON** or **Sparkplug B** tab.
3. Check **Enable the MQTT JSON server** (or **Enable the Sparkplug B server**).
4. Fill in the broker connection (see below).
5. Choose the variables to send.
6. Click **Save** in the window.

![MQTT JSON tab of the Servers window: broker connection with Host, Port, credentials, Use TLS, topic prefix and QoS, then the table of variables sent with the After an outage column](../../integration/store-and-forward-1.png)

### Broker connection

**1\. Host** — name or IP address of the broker.

**2\. Port** — `1883` in clear text, `8883` with TLS. Any other port is kept as is.

**3\. Client ID** — the controller's connection identifier. Empty = automatic. Two controllers must not use the same one.

**4\. Username** and **Password** — broker credentials, if the broker requires them. Leave **Password** empty to keep the saved password; **Remove the saved password** deletes it.

**5\. Use TLS** — encrypts the connection (see [Securing the connection](#securing-the-connection-tls)). Checking or unchecking the box switches the port from `1883` to `8883`, and back, only if it is set to the other standard port.

The connection state appears at the top of the block: **Connected**, **Not connected**, **Enabled, not started yet** or **Disabled**, with the number of values sent (**Samples sent: n**).

### Variables sent

The table under the connection lists all the Data-Plug variables:

| Column | Role |
|---|---|
| **Sent** | Checked: the variable is sent by this connector. |
| **Point** | Name and description of the variable. |
| **After an outage** | **buffered**: the variable is historized and will be caught up after an outage. **live only**: its **History** setting is **Off**, it is sent live only. |
| **Writable** | Checked: the broker can write this variable (see [MQTT JSON output](/en/integration/mqtt-json/)). |

Check **Include new variables automatically** to also send variables added to the Data-Plug later, except those you uncheck. Without this box, only checked variables are sent. If none is checked, the connector sends nothing.

For a variable to be caught up after an outage, its **History** setting must be active: the connector records nothing on its own.

## Catching up data after an outage

Both connectors catch up data. On reconnection:

1. the current values of all variables are sent first;
2. then the controller resends, in the background, the values recorded during the outage, in chronological order, without delaying live data.

In MQTT JSON, replayed values carry the `"replay": true` marker and never replace the retained value (**retain**) on the broker. In Sparkplug B, they are sent in DDATA messages where each metric carries `is_historical = true` and its original timestamp (see [Sparkplug B output](/en/integration/sparkplug-b/)).

The controller considers a value delivered only after the broker acknowledges it: a power cut during catch-up resumes at the same point. In MQTT JSON, at worst, one batch of values is sent twice.

Two settings, under the variables table:

**1\. Catch-up rate (samples/s, 0 = no limit)** — catch-up throughput, `200` values per second by default, to spare a 4G link.

**2\. Catch-up depth (days, 0 = no catch-up)** — maximum age caught up, `7` days by default. Older data is ignored. `0` disables catch-up.

Under these settings, a line shows the catch-up state of the active connector: **Catch-up in progress: n sample(s) replayed since start** during catch-up, **Catch-up up to date: n sample(s) replayed since start** once finished, or **Catch-up inactive (historian stopped or depth 0): live only** if catch-up is disabled.

Live, a variable is sent on each value change.

:::note
When you first connect a broker, nothing earlier is sent: tracking starts at that moment. The controller does not send weeks of history to a new broker.
:::

## Securing the connection (TLS)

Check **Use TLS** to encrypt the connection. The controller requires TLS 1.2 at minimum. A misconfigured TLS never falls back to a clear-text connection: the connector does not start and shows the error.

### Verifying the broker certificate

**Server certificate check** offers three modes:

| Mode | When to use it |
|---|---|
| **System trusted authorities (default)** | Broker with a public certificate, issued by a recognized authority. |
| **Custom CA / server certificate** | Local broker (Mosquitto, EMQX, Ignition…) with a private authority or a self-signed certificate. Only imported certificates are accepted. |
| **Do not verify the server certificate (insecure, testing only)** | Testing only. Anyone can impersonate the broker. |

In custom mode, fill in the **Trusted CA / server certificates** list in one of these two ways:

- **Import**: a PEM file containing the authority (or chain) that signed the broker certificate, or the broker's self-signed certificate;
- **Trust this certificate**: let the controller connect once. It shows the certificate presented by the broker, with its fingerprint. Check the fingerprint with the broker administrator, then click the button: the controller reconnects immediately.

**Verify host name**, checked by default, checks that the certificate was issued for the name or address entered in **Host**. Uncheck it only for an IP address with a self-signed certificate that does not contain it.

### Client certificate (mutual TLS)

Some brokers also require a certificate from the controller. In **Client certificate (mutual TLS)**:

- **Generate on the box**: the private key is created on the controller and never leaves it. Download the certificate, or the certificate signing request (CSR), and have the broker administrator approve or sign it;
- **Import certificate + key…**: import a certificate and its private key in PEM format, with the key password if the key is encrypted.

:::caution
If the selected client certificate is deleted, the connector no longer starts. Select another one, or choose **None** if the broker does not require it.
:::

## Troubleshooting

When the connection fails, the message appears in the connection block.

| Message | Cause | What to do |
|---|---|---|
| TLS: broker certificate not trusted (unknown authority) | Self-signed certificate, or authority unknown to the controller | **Trust this certificate** after checking the fingerprint, or import the authority in **Custom CA / server certificate** mode. |
| TLS: the broker certificate does not match the address (host name) | Certificate issued for a name other than the one entered in **Host** | Enter the certificate name in **Host**, or trust the broker's exact certificate. |
| TLS: certificate expired | Broker certificate expired, or wrong time on the controller | Renew the certificate on the broker; check the controller's time. |
| Broker refused the credentials (bad user name or password). | Credentials refused | Check **Username** and **Password**. |
| Broker refused the connection: not authorized (check user name, password, client certificate). | Rights refused by the broker | Check the credentials, the client certificate and the account's rights on the broker. |

Other errors (broker unreachable, port closed, TLS checked on a clear-text port or the reverse) appear with the connection's technical message. Then check the address, the port, the **Use TLS** box and the controller's network access.

As long as the connection fails, the controller runs the diagnosis again at most every 30 seconds.

**Catch-up does not progress.** The **Catch-up in progress** count no longer increases: the broker does not respond, or the catch-up rate is too low for the volume to resend. Increase **Catch-up rate**.

**"Catch-up inactive (historian stopped or depth 0): live only".** The controller's history is stopped, or **Catch-up depth** is `0`: the connector sends live data only.

**A variable is not caught up after an outage.** Its **After an outage** column shows **live only**: enable its **History** setting.
