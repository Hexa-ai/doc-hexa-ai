---
title: "Data-Explorer"
description: "Display the history and live values of the HAI-P200-4G variables: curves, period comparison, aggregation, saved views and CSV export."
sidebar:
  order: 1
---

The Data-Explorer displays the data recorded by the Data-Plug as curves or as a table. Use it to analyse a past period, follow live values, compare two periods or export the data to CSV.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- Historized variables: their **History** setting is not **Off** (see [Data history](/en/acquisition/history/)).

## Open the Data-Explorer

Open **Data & Monitoring > Data-Explorer**. The top bar groups the mode, the period, the display and the actions. The **Curves** panel lists the plotted variables.

<figure class="wide">

![Data-Explorer in Historical mode: top bar with the mode, the period and the Save and Export CSV buttons, Curves panel with two variables on two axes, curves over 1 hour](../../monitoring/data-explorer-1.png)

</figure>

## Choose the mode

**Mode** offers three choices:

| Mode | Use |
|---|---|
| **Historical** | Analyse a past period. |
| **Live** | Follow live values over a sliding window. |
| **Batch** | Display the exact period of a production batch (see [Batch management](/en/monitoring/batches/)). |

### Period in Historical mode

**Time range** offers 15 min, 1 h, 6 h, 12 h, 1 day, 3 days, 7 days, 30 days, or **Custom**. With **Custom**, enter the start and the end in **From** and **To**, in the **Options** menu.

Zoom with the mouse wheel on the chart, or with the scroll bar below it: the visible area is reloaded with more detail. **Full range** cancels the zoom.

### Window in Live mode

**Live window** sets the displayed duration: 1, 5, 10, 15, 30 or 60 minutes (10 by default). New values are added on the right as they arrive.

## Add curves

1. In the **Curves** panel, click **Add a curve**.
2. Choose the variable in **Choose a variable…**. The **Search a variable…** field filters the list.
3. Adjust the curve if needed:
   - **Colour**: colour of the curve;
   - **Curve type**: **Auto curve**, **Smooth**, **Straight** or **Steps**;
   - **Left / right axis**: places the curve on a second axis, on the right. Useful for two quantities with different scales (a temperature and a pressure, for example);
   - **Show / hide**: hides the curve without removing it;
   - **Remove**: removes it.

### Plots by category

The Data-Explorer picks the plot type from the variable's category:

| Category | Plot |
|---|---|
| Measure | Curve |
| State, alarm | Step chart, each variable on its own band |
| Counter | Total per interval, as bars |
| Position | Route plot, below the chart, with the start point and the end point |

A Boolean variable is always plotted as a 0/1 step chart, whatever its category.

### Threshold lines

**Threshold lines** adds dashed horizontal lines to a curve. Click **Free line**, then enter the value, a label and a colour.

## Set the aggregation and the display

The **Options** menu groups:

**1\. Measures: step** — calculation interval for measures: **Raw** (raw values), **Second**, **Minute**, **5 minutes**, **Hour**, **Day**, **Week** or **Month**. Steps too fine for the period are not offered; **Raw** is only available up to 2 hours.

**2\. Function** — calculation applied to each interval: **Average**, **Minimum** or **Maximum**.

**3\. Counters: total per** — accumulation interval for counters: **Hour**, **Day**, **Week** or **Month**.

**4\. Connect points** — always joins the points of a curve, even across a gap. When unchecked, gaps stay visible.

**5\. Markers** — points on the curve: **Auto (few points)**, **Always** or **Hidden (line only)**.

Below the chart, a note shows whether the values are raw (**Raw values**) or aggregated, and the number of points.

## Compare two periods

In **Options**, check **Compare with another period**, then choose **Start of compared period**. The compared period, of the same duration, is overlaid on the displayed period.

## Display texts and dates

**Display** switches between **Curves** and **Table**. The table lists, with timestamps, the values of text or date variables, which cannot be plotted as curves.

- **Filter (value or name)** filters the rows.
- **Sort by time** sorts from oldest to newest, or the reverse.
- **Add the selected curves** adds the curve variables to the table.
- **Export table as CSV** exports all the filtered rows of the period, up to 100,000.

In **Live** mode, the table refreshes every 5 seconds.

## Save a view

A view keeps the variables, their settings, the period and the options.

- **Save** saves the current view.
- The **Views** menu lets you **Save as…**, **Rename view**, **Delete view** and **Set as default view**. The default view opens when you arrive on the page. Saved views also appear under **Data-Explorer** in the navigation menu.

## Export to CSV

**Export CSV** downloads the values of the displayed curves, over the displayed period.

## Display camera photos

If cameras are configured, **Photos** shows markers on the chart at the moments a photo was taken. Click a marker to open the photo, browse with **Previous photo** and **Next photo**, or download it with **Download photo**. **Cameras shown** chooses the cameras displayed.

## Guest access

If the administrator has opened the Data-Explorer to guests (see [Guest access](/en/network/guest-access/)), a guest can view the curves and export the data, but cannot save a view.

## Troubleshooting

**"No data for this period."** No value was recorded over the period: widen **Time range**, or check the variable's **History** setting.

**A text or date variable does not appear in the curves.** These variables cannot be plotted: switch to **Table**.

**The curve shows steps instead of a line.** The variable is in the State or Alarm category, or **Curve type** is set to **Steps**.
