---
title: "MQTT JSON output"
description: "Publish HAI-P200-4G variables to an MQTT broker in JSON: settings, topics, per-variable or grouped format, and remote writes."
sidebar:
  order: 2
---

The MQTT JSON connector publishes the Data-Plug variables to your MQTT broker, in a JSON format any tool can read: Node-RED, a database, a script or an in-house application. It can also receive writes from the broker. The settings shared by the two connectors (enabling, choice of variables, catch-up after an outage, TLS) are described in [Store & Forward](/en/integration/store-and-forward/).

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- An MQTT broker reachable from the controller.
- The MQTT JSON connector enabled (see [Store & Forward](/en/integration/store-and-forward/)).

## Setting up publication

In **Servers > MQTT JSON**, under the broker connection:

**1\. Topic prefix** — start of all published topics. Default `hai/<controller name>`, where the name is the controller's network name (hostname), e.g. `hai/usine-a`. The characters `+` and `#` are replaced with `_`.

**2\. QoS** — `0`, `1` or `2`, `1` by default. Status messages and write responses are always sent at QoS 1.

**3\. Retain published values** — checked by default: the broker keeps the last value of each variable, and a new subscriber receives it immediately. Applies only to the **One topic per variable** format.

**4\. Accept writes from the server** — allows the broker to write variables (see below).

## Choosing the message format

**Message format** offers two exclusive formats: the controller publishes either one or the other, never both.

| Format | Topic | When to choose it |
|---|---|---|
| **One topic per variable** (default) | `<prefix>/<device>/<variable>` | A subscriber reads a few variables, or each variable feeds a separate process. |
| **Grouped (one message for all variables)** | `<prefix>/grouped` | Many variables, or a consumer that prefers a single message per period. |

Changing format does not clean up the broker: the retained values of the old format stay there. Clear them on the broker side if a consumer might read them.

### Per-variable format

Each value is sent on its own topic, on each change:

```text
hai/usine-a/Four/Temp
```

```json
{"value": 21.5, "ts": "2026-11-19T10:00:00.123Z", "quality": "good", "unit": "°C"}
```

| Field | Content |
|---|---|
| `value` | The value: `true`/`false`, number or text. |
| `ts` | Acquisition time of the value (not send time), in UTC, to the millisecond. |
| `quality` | Always `good`: only valid values are published. |
| `unit` | Unit of the variable, if it has one. |
| `replay` | Present and set to `true` only on a value resent after an outage. |

On connection, the current value of each variable is sent once. After that, a value identical to the previous one is not resent.

**Minimum interval per variable (ms, 0 = off)** limits the rate: a variable that changes faster is published only once per interval, and the last value is always sent when the interval ends. Intermediate values stay in the controller's history.

### Grouped format

Every **Grouped message period (s)** seconds (`1` by default), a single message contains the last value of each variable:

```json
{"timestamp": "2026-11-19T10:00:01.000Z", "seq": 42, "part": 1, "parts": 1,
 "metrics": {
   "Four/Temp":     {"value": 21.5, "ts": "2026-11-19T10:00:00.123Z", "quality": "good", "unit": "°C"},
   "Four/Run":      {"value": true, "ts": "2026-11-19T09:58:12.000Z", "quality": "good"},
   "Pompe 1/Débit": {"value": 12,   "ts": "2026-11-19T10:00:00.500Z", "quality": "good"}}}
```

| Field | Content |
|---|---|
| `timestamp` | Send time of the message. |
| `seq` | Message number, incremented by 1 each period. Restarts at 0 when the connector restarts. |
| `part`, `parts` | Part number and number of parts (see below). |
| `metrics` | One entry per variable, under the key `device/variable`, with the same fields as the per-variable format. |

A message never exceeds **Maximum message size (bytes)**, `131072` (128 KiB) by default. Beyond that, the controller splits it into several parts with the same `seq`, preferably device by device. To rebuild the whole set, merge the `metrics` of the messages that share the same `seq`. Do not exceed the maximum size accepted by your broker, nor 8 MiB.

The grouped format never uses **retain**: a new subscriber waits at most one period.

## Tracking the controller's presence

The `<prefix>/status` topic is `online` when the controller is connected. If the connection drops abruptly (network loss, power cut), the broker itself publishes `offline` on this topic. The message is retained: a subscriber always knows the controller's state.

## Writing a variable from the broker

For a write to be accepted, all of the following are required:

1. **Accept writes from the server** checked;
2. **Accept writes received through this connector** checked, under the variables table;
3. the **Writable** column checked for this variable;
4. the **Control** setting enabled in the variable's settings.

Then publish the value on the variable's topic followed by `/set`, without **retain**:

```text
hai/usine-a/Pompe 1/Consigne/set
```

```json
42.5
```

The value can be sent alone (`42.5`, `true`) or as `{"value": 42.5}`. The controller replies on the same topic followed by `/result`:

```json
{"ok": true, "value": 42.5}
```

If the write is refused, `ok` is `false` and `error` gives the reason:

| Code | Cause |
|---|---|
| `retained_ignored` | The command message was retained. A retained message is never executed. |
| `writes_disabled` | **Accept writes from the server** is unchecked. |
| `bad_type` | Value unreadable or of a type that does not match the variable. |
| `unknown_point` | No variable has this name. |
| `not_writable` | The variable is not checked **Writable**, or its **Control** setting is disabled. |
| `rate_limited` | A write was already received for this variable less than 0.5 s ago. The command is not executed. |
| `out_of_range` | Value outside the limits defined in the variable's **Control** setting. |

:::danger
The HAI-P200-4G is not a safety device for people or machines. Never use a write received over MQTT for an emergency stop, an interlock or any other safety function.
:::

## Topic names

Device and variable names are used as is in topics, including accents, spaces and dots. MQTT reserved characters are encoded:

| Character | Becomes |
|---|---|
| `/` | `%2F` |
| `+` | `%2B` |
| `#` | `%23` |
| `%` | `%25` |

Example: the variable `Débit m3/h` of the device `Pompe 1` is published on `<prefix>/Pompe 1/Débit m3%2Fh`.

:::caution
Renaming a device or a variable changes its topic. Update the subscribers concerned.
:::

## Troubleshooting

**No message arrives.** Check that the connector shows **Connected**, that variables are checked **Sent**, and that you are subscribed to the right prefix (e.g. `hai/usine-a/#`).

**Nothing on the per-variable topics.** The **Grouped** format is selected: values are sent on `<prefix>/grouped`.

**A write does nothing.** Subscribe to `<topic>/set/result` to read the refusal code.

**Old values arrive after an outage.** This is the catch-up: they carry `"replay": true`. See [Store & Forward](/en/integration/store-and-forward/).
