---
title: "Sparkplug B output"
description: "Publish HAI-P200-4G variables in Sparkplug B 3.0 to an MQTT broker, for Ignition and compatible platforms: settings, catch-up and writes."
sidebar:
  order: 3
---

The Sparkplug B connector publishes the Data-Plug variables according to the Sparkplug B 3.0 standard, used in particular by Ignition. The controller presents itself as a node (**Edge Node**): each Data-Plug device becomes a Sparkplug **device**, and each variable a **metric**. The settings shared by the two connectors (enabling, choice of variables, TLS) are described in [Store & Forward](/en/integration/store-and-forward/).

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- An MQTT broker reachable from the controller and from your Sparkplug B platform.
- The Sparkplug B connector enabled (see [Store & Forward](/en/integration/store-and-forward/)).

## What the controller publishes

Messages follow the Sparkplug B 3.0 standard (MQTT 3.1.1, `spBv1.0` namespace):

| Sparkplug element | In the controller |
|---|---|
| Group | **Group ID** (see below) |
| Edge Node | The controller, named by **Edge Node ID** |
| Device | A Data-Plug device, under its name |
| Metric | A variable, with its type and unit (`engUnit` property) |

A variable whose name contains dots appears in folders: `Pompe1.Debit` becomes `Pompe1/Debit`. In device names, the characters `+`, `#` and `/` are replaced with `_`.

On connection, the controller publishes its birth (NBIRTH, then one DBIRTH per device) with the current value of each variable. After that, only changing values are sent (DDATA). The controller publishes a new birth when you add or modify variables or devices.

When a device has not responded for 3 seconds, the controller publishes its death (DDEATH); when it comes back, a new birth (DBIRTH). If the controller itself disappears from the broker, the broker publishes its death (NDEATH).

## Catch-up after an outage

The controller keeps recording its variables in its history during an outage. After a broker or network outage, or when the primary host returns if **Primary Host ID** is set:

1. the controller is reborn (NBIRTH, then DBIRTH) with the current values;
2. live data resumes immediately;
3. in the background, the controller resends the values recorded during the outage, in chronological order: DDATA messages where each metric carries `is_historical = true` and its original timestamp.

Only variables sent by Sparkplug B **and** historized (**History** setting other than **Off**) are caught up: the **After an outage** column shows them as **buffered**. Catch-up rate and depth are set with **Catch-up rate (samples/s, 0 = no limit)** and **Catch-up depth (days, 0 = no catch-up)**, as for MQTT JSON (see [Store & Forward](/en/integration/store-and-forward/)). Catch-up is inactive if the controller's history is stopped or if the depth is `0`.

The controller considers a value delivered only after the broker acknowledges it: an outage during catch-up resumes at the same point. When the connector starts for the first time, nothing earlier is resent.

<!-- TO VERIFY: how Ignition stores is_historical values — catch-up was only tested with a fake host, not with a real Ignition -->

## Setting the node identity

In **Servers > Sparkplug B**, under the broker connection:

**1\. Group ID** — Sparkplug group of the controller. Empty = `HAI`.

**2\. Edge Node ID** — name of the controller in Sparkplug. Empty = the controller's network name (hostname). Give a different name to each controller in the same group.

**3\. Primary Host ID** — optional. If you set it, the controller waits for the host application with this name (e.g. Ignition) to announce it is online before publishing, and closes its session when the host goes offline. Meanwhile, it keeps recording: it catches up the values when the host returns.

The characters `+`, `#` and `/` are not accepted in these fields. Empty **Client ID** = `hai-sparkplug-<controller network name>`.

When catch-up is active, data messages (DDATA) are sent at QoS 1, so the controller knows what the broker received; otherwise, at QoS 0. Birth messages are sent at QoS 0, node death messages at QoS 1.

## Configuring the receiving platform

On the platform side, you need to:

1. connect to the same broker as the controller;
2. subscribe to the Sparkplug B namespace, for the controller's **Group ID** or for all groups;
3. if you use **Primary Host ID**, declare exactly the same primary host identifier.

The controller then appears under `<Group ID>/<Edge Node ID>`, with one folder per device.

<!-- TO VERIFY: Ignition MQTT Engine step-by-step (labels, menus) — interoperability was only tested with a fake host, never with a real Ignition -->

To request a new birth on demand, write `true` to the node's `Node Control/Rebirth` metric.

## Writing a variable from the platform

A Sparkplug platform writes a metric by sending a DCMD command. The controller accepts it only if:

1. the variable is checked **Writable** in the variables table of the **Sparkplug B** tab;
2. **Accept writes received through this connector** is checked;
3. the variable's **Control** setting is enabled;
4. the device is online.

The controller also checks the type and limits of the value. A refused command changes nothing and is recorded in the controller's log.

:::danger
The HAI-P200-4G is not a safety device for people or machines. Never use a write received over Sparkplug B for an emergency stop, an interlock or any other safety function.
:::

## Limitations

- No Template or DataSet metrics; the only published property is the unit (`engUnit`).
- The `Node Control/Next Server` command reconnects the controller to the same broker: there is no backup broker.
- MQTT 3.1.1 only.

## Troubleshooting

**The controller does not appear in the platform.** Check that the connector shows **Connected**, that variables are checked **Sent**, and that the platform is subscribed to the right **Group ID**.

**The controller is connected but publishes nothing.** If **Primary Host ID** is set, the controller waits for this host to be online. Check that the identifier is identical on both sides, or clear the field.

**Old values arrive after an outage.** This is the catch-up: they are marked `is_historical` and carry their original timestamp.

**A device appears dead (DDEATH).** The controller no longer reads it: check its link in the configurator's **Variables** tab.

**A write has no effect.** Check the four conditions above, then the controller's log.
