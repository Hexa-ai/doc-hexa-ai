---
title: "MQTT API"
description: "Control the HAI-P200-4G and read its data through the local MQTT broker: reboot, history recording, SMS, device values, alarms, storage and location."
sidebar:
  order: 5
---

The HAI-P200-4G embeds a local MQTT broker. Node-RED and the applications installed on the controller connect to it to read device values, send SMS or reboot the controller. This page lists the available topics and the format of their messages.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- An MQTT client running on the controller, e.g. Node-RED (**Add-ons** menu), connected to `localhost`, port `1883`.

## Controlling power

| Topic | Action |
|---|---|
| `service/reboot` | Reboots the controller. |
| `service/shutdown` | Shuts down the controller. |

The message content is ignored: `1`, `true` or an empty message all work.

## Pausing history recording

| Topic | Action |
|---|---|
| `service/dataplug/record/stop` | Pauses history recording. Acquisition continues. |
| `service/dataplug/record/start` | Resumes recording. |

The message content is ignored. The history settings of each variable are not changed.

:::caution
The pause is not shown in the configurator, and it does not survive a controller reboot: recording then resumes on its own. If your flow pauses history during maintenance, publish `service/dataplug/record/start` at the end, and publish `stop` again after a reboot if maintenance continues.
:::

## Sending and receiving SMS

### Sending an SMS

Publish on `service/sms/send` a JSON message with the number in international format:

```json
{ "number": "+33612345678", "message": "Alerte : niveau cuve bas !" }
```

### Listening for received SMS

Subscribe to `service/sms/received`. Each SMS received by the controller is published there:

```json
{ "number": "+33612345678", "message": "Texte du SMS reçu" }
```

Example use: a Node-RED flow that replies by SMS to a message containing "STATUS".

## Reading device values

The Data-Plug publishes values on the local broker only if publication is enabled. It is disabled by default, because HAI-OS, the history and the alarms do not need it.

### Enabling publication

1. Open **Data & Monitoring > Data-Plug**.
2. Click the **Engine** button.
3. In **Publish values to the local MQTT broker**, enable **Publish values to local MQTT broker**.
4. Click **Apply**.

Even when publication is disabled, alarm publication continues (see below).

![Data-Plug Acquisition engine window, Publish values to the local MQTT broker block with the switch enabled, the minimum interval per variable and the Apply button](../../integration/mqtt-api-1.png)

### Device topics

Values are grouped by device, under the prefix `hai/<controller name>`, where the name is the controller's network name (hostname):

| Topic | Content | Retained |
|---|---|---|
| `hai/<controller>/dev/<device>/state` | Full state of the device: all its variables. Published at startup, after each configuration change and every 60 s. | Yes |
| `hai/<controller>/dev/<device>/delta` | Only the variables that changed, grouped every 250 ms. No message if nothing changes. | No |
| `hai/<controller>/status` | Data-Plug availability: `{"v": 1, "box": "usine-a", "state": "online"}`, or `"offline"` if the Data-Plug stops. | Yes |

To receive everything, subscribe to `hai/+/dev/#`. A client that connects immediately receives the last full state of each device, thanks to the retained message.

A device with more than 1,000 variables, or whose message would exceed 128 KiB, is published in several parts: `…/state/1`, `…/state/2`, and so on.

### Message format

```json
{
  "v": 1, "box": "usine-a", "dev": "Automate1", "seq": 12345, "kind": "full", "ts": 1764200000123,
  "vars": {
    "Cuve.Niveau":  {"v": 12.5, "ts": 1764200000100, "q": "good", "t": "float", "u": "m", "c": "measure", "l": "default"},
    "Pompe.Marche": {"v": true, "ts": 1764199990000, "q": "good", "t": "bool", "c": "state", "l": "default"}
  }
}
```

| Field | Content |
|---|---|
| `v` | Format version, always `1`. |
| `box`, `dev` | Name of the controller and of the device. |
| `seq` | Message counter. A gap in numbering means a lost message: read the `state` topic again. |
| `kind` | `full` on `state`, `delta` on `delta`. |
| `ts` | Send time, in milliseconds since 1 January 1970 (UTC). |
| `part`, `parts` | Present only if the device is published in several parts. |
| `vars` | One entry per variable, under its name. |

For each variable:

| Field | Content |
|---|---|
| `v` | The value. `null` if it is not a valid number. |
| `ts` | Acquisition time of the value, in milliseconds (UTC). |
| `q` | Quality: `good`, or `bad` if the read failed. |
| `t` | Type: `bool`, `int`, `float` or `string`. Only in `state`. |
| `u` | Unit, if the variable has one. Only in `state`. |
| `c` | Category of the variable (e.g. `measure`, `state`, `alarm`). |
| `l` | Alarm level of the topic (e.g. `default`). |
| `forced` | Present and set to `true` if the value is forced. |

In a Node-RED **mqtt in** node, choose the **a parsed JSON object** output: the value of a variable is then read in `msg.payload.vars["Cuve.Niveau"].v`.

:::caution
The old `data/all/…` and `data/favorites/…` topics are no longer published. Node-RED flows subscribed to `data/all/#` no longer receive anything: subscribe them to the `hai/<controller>/dev/…` topics and adapt how the value is read (`vars[…].v` instead of `fields.value`).
:::

## Monitoring alarms

| Topic | Content | Retained |
|---|---|---|
| `hai/<controller>/alarms` | One message for each alarm state change. | No |
| `hai/<controller>/alarms/state` | Current state of all alarms. | Yes |

Alarms are published even when **Publish values to local MQTT broker** is disabled.

Example event:

```json
{"v": 1, "box": "usine-a", "seq": 812, "ts": 1764200000123, "alarm": "Cuve.Niveau_SH", "severity": "warning", "state": 1, "kind": "raise", "notify": true}
```

| Field | Content |
|---|---|
| `alarm` | Name of the alarm. |
| `severity` | Severity: `info`, `warning` or `error`. |
| `state` | `0` = inactive, `1` = active, `2` = suppressed. |
| `kind` | `raise` (appearance), `clear` (disappearance) or `suppress` (suppression). |
| `notify` | `true` if the event triggers a notification. |
| `cause` | Present only in some cases, e.g. `disabled` when the alarm is disabled. |

`seq` uses the number from the controller's alarm log: if a number is missing, read `alarms/state` again.

## Writing a variable from Node-RED

The Data-Plug does not accept writes through the local broker. For a Node-RED flow to write a variable, go through the controller's servers: connect the flow to the Data-Plug's OPC UA or Modbus TCP server, and allow writing to the variable. See [Modbus TCP and OPC UA servers](/en/acquisition/servers/).

## Monitoring storage

The `service/storage/status` topic gives the usage of the internal memory and of the microSD card. It is published every 5 minutes, as a retained message:

```json
{
  "internal": {"used": 5495607296, "total": 30158270464, "free": 23380758528, "percent": 19.0},
  "external": {"used": 1073741824, "total": 31914983424, "free": 30841241600, "percent": 3.4}
}
```

`used`, `total` and `free` are in bytes. `external` is `null` if no valid card is mounted.

## Knowing the controller's location

The `service/location` topic gives the estimated location of the controller. It is published every hour, as a retained message:

```json
{
  "latitude": 48.8566, "longitude": 2.3522, "accuracy": 1969,
  "source": "cell", "resolved_at": "2026-07-30T14:05:12+0200", "provider": "…"
}
```

| Field | Content |
|---|---|
| `accuracy` | Radius in meters within which the controller is located. Can be `null`. |
| `source` | `cell`: location of the 4G cell; `cell-neighbours`: estimated from neighboring cells, less accurate. |
| `resolved_at` | Time of the estimate, in the controller's time zone. |
| `provider` | Geolocation service queried. |

The location comes from the mobile network, not from a GPS: expect an accuracy from a few hundred meters to several kilometers. If geolocation is disabled, the controller clears the retained message and no longer publishes anything.

## Troubleshooting

**No values on `hai/…/dev/…`.** Publication is disabled: enable it in the **Engine** panel. The panel also warns you when Node-RED is installed without receiving values.

**An existing Node-RED flow no longer receives anything.** It is subscribed to the old `data/all/…` topics: see the box above.

**The history has unexplained gaps.** A flow may have published `service/dataplug/record/stop` without the matching `start`.
