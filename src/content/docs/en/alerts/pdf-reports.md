---
title: "PDF reports"
description: "Find the daily, weekly and batch PDF reports on the HAI-P200-4G: filter by type, open, download and delete."
sidebar:
  order: 3
---

The HAI-P200-4G keeps a copy of every PDF report it produces: daily reports, weekly reports and batch reports. The **PDF Reports** page gathers them in one place. You find them without going through your mailbox, and you can open or download them at any time.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- The reports you want enabled: daily and weekly reports in **Data & Monitoring > People & notifications**, batch reports through a batch installation (see [Batch management](/en/monitoring/batches/)).

## The three report types

| Type | Produced | Set up in |
|---|---|---|
| **Daily report** | Every day, at the chosen time. | **People & notifications > Report Settings > Daily Report** |
| **Weekly report** | Every week, on the chosen day and time. | **People & notifications > Report Settings > Weekly Report** |
| **Batch report** | When each batch closes. | **Batch** tab of the Data-Plug |

Daily and weekly reports contain the variables checked in the **Rep.** column of the Data-Plug variables table, 10 at most (see [Configure acquisition](/en/acquisition/configuration/)).

## Set up daily and weekly reports

In **Data & Monitoring > People & notifications**, **Report Settings** section, each report has its own settings:

**1\. Enabled** — enables the report. It is sent by e-mail to the recipients on the page.

**2\. Send Day** — weekly report only: the sending day.

**3\. Send Time (HH:MM)** — the sending time, in the controller's local time.

**4\. Attach CSV export** — attaches a CSV file of the report's variables.

**5\. Delete old reports** and **Retention (days)** — deletes reports older than this number of days from the controller.

The **Send Test Daily Report** and **Send Test Weekly Report** buttons produce and send a test report immediately. It appears on the **PDF Reports** page with the label **test**.

## View reports

Open **Data & Monitoring > PDF Reports**. Reports are listed from newest to oldest.

Here is the **PDF Reports** page filtered on batches.

![HAI-OS PDF Reports page: All, Daily, Weekly, Batches filter set to Batches, table of batch reports with number, name, start, end, duration, status and action buttons](../../alerts/pdf-reports-1.png)

1. Choose the type: **All**, **Daily**, **Weekly** or **Batches**.
2. Find the report in the table. The columns depend on the type:
   - daily and weekly reports: **Type** and **Period**;
   - batch reports: **No.**, **Name** (with the installation), **Start**, **End**, **Duration** and **Status**.
3. Use the buttons in the **Actions** column:
   - **Open**: opens the PDF in a new tab (daily and weekly reports);
   - **Download PDF**: downloads the PDF;
   - **Open in Data Explorer**: opens the batch in the Data-Explorer **Batch** mode (batch reports).

**Refresh** reloads the list.

A running batch does not appear: its report is produced when it closes. The **Status** column of a batch report shows **Ready**, **In progress** (report being produced) or **Error**.

Batch reports produced by the old Data-Plug are still listed, with the label **old format**.

## Delete a report

Click **Delete** in the **Actions** column, then confirm. The PDF is erased from the controller.

Only daily reports, weekly reports and old-format batch reports can be deleted here. A batch report is part of the batch's signed folder: it cannot be deleted from this page.

## Guest access

The **PDF Reports** page can be opened to guests (see [Guest access](/en/network/guest-access/)). In **Security > Password Manager**, under the page's checkbox, check the types guests can see: **Daily reports**, **Weekly reports**, **Batch reports**.

A guest sees the label **Guest mode: read only.** They can open and download reports, but cannot delete them.

## Troubleshooting

**The Batches filter does not appear.** The filter only shows the types that are open. For a guest, check that **Batch reports** is checked.

**"Data-Plug engine unavailable: batch reports are not listed."** The Data-Plug engine is stopped: only daily and weekly reports are listed. Check the **Engine** button on the Data-Plug page.

**A batch report stays "In progress" or switches to "Error".** The batch report could not be produced. Open the batch with **Open in Data Explorer** to view its data.

**An old report has disappeared.** Check the **Retention (days)** of the report type: older reports are deleted automatically.
