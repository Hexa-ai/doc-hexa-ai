---
title: "Node-RED"
description: "Connect HAI-P200-4G Node-RED flows to the Data-Plug: live values over MQTT, history through the HTTP API v1, and writes through the controller's servers."
sidebar:
  order: 6
---

Node-RED is available on the HAI-P200-4G as an add-on. Your flows exchange data with the Data-Plug through three paths: the local MQTT broker for live values, the HTTP API v1 for history, and the controller's Modbus TCP or OPC UA servers to write a variable.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- The Node-RED add-on installed and started (see [Add-ons](/en/system/add-ons/)).

Open Node-RED from the add-on card, in **Add-ons**, or at `https://<controller address>/nodered`.

## Choosing the right path

| Need | Path | Details |
|---|---|---|
| Read live values | Local MQTT broker, `hai/<controller>/dev/…` topics | [MQTT API](/en/integration/mqtt-api/) |
| Read history | HTTP API v1, `/api/v1/history` route, with an API key | Below |
| Write a variable | The controller's OPC UA or Modbus TCP server | [Modbus TCP and OPC UA servers](/en/acquisition/servers/) |

The Data-Plug does not accept writes through the MQTT broker: to write, go through the controller's servers.

:::caution
The `@hexa-ai/node-red-contrib-hexa-ai-edge` module and its **DataPlug History** node are no longer maintained. This node reads the old history database, which the Data-Plug no longer feeds: it only returns old data. Replace it with a request to the HTTP API v1, described below.
:::

## Reading history with the HTTP API v1

The controller's HTTP API v1 gives read access to variables, current values, history, alarms and batches. Every request must carry an API key.

### Creating an API key

1. Open **Security > Audit & Logs**, **API keys** section.
2. Fill in **Name (e.g. Ignition workshop)**, e.g. `Node-RED`.
3. Choose the **Read** **Right**. **Read + lot attachments** is only useful to upload attachments to batches.
4. Fill in **Expires on (optional)** if the key must expire.
5. Click **Create key**, then **Copy**.
6. Click **I have copied the key**.

The key is shown only once: the controller keeps only a fingerprint of it. A lost key is replaced with a new one. **Revoke** cuts off a key immediately; the **Recent accesses** list shows the latest calls received.

### Querying history

Send a GET request with the `Authorization: Bearer <key>` header. From Node-RED, which runs on the controller, the address is `https://127.0.0.1`:

```text
GET https://127.0.0.1/api/v1/history?vars=Four.Temp1,Four.Pression&from=2026-12-01T00:00:00&to=2026-12-02T00:00:00&step=15m&agg=avg
Authorization: Bearer <key>
```

| Parameter | Content |
|---|---|
| `vars` | Variable names, separated by commas. 50 at most. Required. |
| `from`, `to` | Start and end, in ISO 8601 or in milliseconds since 1 January 1970. A date without a time offset is read in the controller's local time. Default: the last 24 hours. |
| `step` | Calculation step: `auto` (default), `raw`, `1s`, `1m`, `5m`, `1h`, `1d`, `1w` or `1M`. `raw` is limited to 2 hours; a step that is too fine is widened. |
| `agg` | Calculation per step for measurements: `avg` (default), `min`, `max` or `last`. Counters always give the increase per step. |
| `max_points` | Maximum number of points per variable, from 10 to 20,000, 4,000 by default. |

In Node-RED, send this request with an **http request** node. The controller's HTTPS certificate is self-signed: the connection must accept it.

<!-- TO VERIFY: exact settings of the Node-RED http request node (header, TLS configuration without certificate verification) — not tested on the controller -->

### Reading the response

The response is a JSON object:

```json
{
  "ok": true,
  "tz": "Europe/Paris",
  "step": "15m",
  "series": [
    {
      "name": "Four.Temp1",
      "unit": "°C",
      "category": "measure",
      "count": 96,
      "downsampled": false,
      "points": [[1764543600000, 182.4], [1764544500000, 183.1]]
    }
  ],
  "unknown": [],
  "skipped": []
}
```

| Field | Content |
|---|---|
| `step` | The step actually used, which may be wider than the one requested. |
| `series` | One entry per variable: unit, category, number of points and `points`, pairs of `[time in milliseconds, value]`. |
| `downsampled` | `true` if the series was reduced to respect `max_points`. |
| `unknown` | Unknown variable names. |
| `skipped` | Text or date variables, which this route does not return. |

States and alarms are returned as change points.

The full API documentation, with all its routes, opens on the controller at `https://<controller address>/api/v1/docs`, or through the **API documentation (OpenAPI)** link in the **API keys** section. The list of variable names is available from the `/api/v1/variables` route.

## Reserved ports

Node-RED does not run with administrator rights. A flow therefore cannot listen on a port below 1024: a Modbus TCP server created in Node-RED must listen on another port, e.g. `1502`, instead of `502`. Querying a device on its port `502` is still possible. **exec** nodes do not run as administrator either.

## Troubleshooting

**Error 401.** The key is missing, unknown, revoked or expired (`missing_key`, `invalid_key`, `revoked_key`, `expired_key`). Check the `Authorization: Bearer <key>` header, or create a new key.

**Error 429.** A key is limited to 120 requests per minute. Space out the flow's requests.

**Error 400 `too_many_vars`.** The request asks for more than 50 variables: split it.

**A variable is missing from `series`.** If its name is in `unknown`, check it with the `/api/v1/variables` route. If it is in `skipped`, it is a text or date variable. Also check that its **History** setting is not **Off** (see [Data history](/en/acquisition/history/)).

**A flow subscribed to `data/all/#` no longer receives anything.** These topics are no longer published: see [MQTT API](/en/integration/mqtt-api/).
