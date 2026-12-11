---
title: "Batch management"
description: "Track each production batch: trigger, kept variables, signed PDF report, approval, delivery by e-mail or FTP and batch verification."
sidebar:
  order: 2
---

A batch is a production period identified by a number: a cooking run, an oven load, a wash cycle. The HAI-P200-4G detects the start and end of each batch from a variable, keeps the relevant curves and values, and produces a signed folder with a PDF report when the batch closes. Use batches when you must prove, batch by batch, how a product was made.

## Prerequisites

- A HAI-P200-4G with HAI-OS.
- A variable that identifies the batch: a batch number written by the PLC, or a Boolean that is true for the whole duration of the batch.
- For delivery by e-mail: a configured sending server and recipients in **Data & Monitoring > People & notifications**.

## How the controller splits batches

Each monitored machine is an **installation**. An installation has its own identification variable and its own trigger. Several installations can have batches running at the same time, independently of each other.

| Trigger | Batch start | Batch end | Batch number |
|---|---|---|---|
| **Value change** | The variable takes a new value. | The variable changes again: the next batch starts at the same instant. The values `0` or empty close the batch without opening another one. | The value of the variable. |
| **Boolean** | The variable becomes true. | The variable becomes false again. | Automatic number: `<installation>-00001`, `<installation>-00002`… |

A batch shorter than the **Minimum duration** is ignored: no record, no folder. This avoids creating batches on a bounce or an input error.

The identification variable is only taken into account if its value is valid. If the link with the PLC is lost, the running batch continues. After the controller restarts, the running batch resumes if the variable has not changed.

## Create an installation

Installations are set up in the **Batch** tab of the **Data & Monitoring > Data-Plug** page.

1. Open the **Batch** tab, then click **Installation**.
2. Fill in the fields below.
3. Add the variables to keep with each batch (next section).
4. Click **Save**.

**1\. Name** — name of the installation, shown in the Data-Explorer and in the report. Required.

**2\. Description** — free text, optional.

**3\. Identification variable** — the variable that carries the batch number: an acquired, internal or calculated variable, or one published by the logic. System and diagnostic variables are not offered.

**4\. Trigger** — **Value change** or **Boolean**, see the table above.

**5\. Minimum duration** — minimum duration of a batch. **60 s** by default, 7 days at most.

Here is the **Batch** tab with an installation open.

![Batch tab of the Data-Plug configurator: list of installations on the left, General, Batch identification and Variables settings of an installation on the right](../../monitoring/batches-1.png)

:::note
If you already used the "batch variable" box of the old Data-Plug, that variable automatically becomes the installation "Installation 1". It is saved at the next **Save**.
:::

## Choose the variables kept with each batch

Click **Add variables**, check the variables, then click **Add**. For each variable, check one or more types:

| Type | What is kept |
|---|---|
| **Time series** | The curve for the whole batch. |
| **Parameter** | The value read at the start of the batch, e.g. a setpoint. |
| **Result** | The value read at the end of the batch, e.g. a final measurement. |

Three settings complete each row:

- **Header**: the variable is shown at the top of the batch record and of the report. **5 variables at most** per installation.
- **Group**: name of the section where the variable appears in the parameters and results table. Empty: a single list.
- **Plot**: plot type in the PDF report, for a **Time series** variable. **Auto** picks **Counter** for a counter, **States** for a Boolean or a text, **Curve** otherwise.

The same variable can belong to several installations.

## Set up the batch report

The following sections of the installation set the content of the PDF report.

**Alarms in the report** — check the severities (**Error**, **Warning**, **Info**) of the alarms to list in the report. The report includes the alarms of the installation's devices raised during the batch or already active at its start. No box checked: no alarm summary.

**Alarm markers on curves** — alarms always appear in an "Alarm timeline" strip. Check this box to also add a triangle on the curves at each alarm start.

**Batch context** — up to **8 variables** that describe the batch: part reference, production order, operator, recipe. The controller reads them at the start **and** at the end of the batch and prints both values in the report. This shows you whether one of them changed during the batch.

**Report** — **Report title** and **Compliance text (end of report)**, e.g. "Processed in accordance with the specifications".

**Company identity (all installations)** — company name, address, contact and logo (PNG or JPEG, 256 KB at most). This information is printed at the top of each report. It is frozen in each batch when the batch closes: changing it does not change batches already closed.

## Have batches approved

Approval requires one or two people to approve or reject each closed batch. It is set up in the **Batch visa** section of the installation.

**1\. Number of steps** — **Disabled**, **1 step** or **2 steps in a row**.

**2\. Mode** — **Free visa**: the signer types their name or picks it from the list, without a code. **Visa with personal code**: the signer picks their name and types their personal approval code.

**3\. Name of step** — name of each step, e.g. "Quality control" then "Release".

**4\. Signers of this step** — the people allowed to approve. Required in code mode, optional in free mode.

Signers and their personal codes are managed in **Data & Monitoring > People & notifications**, on each person's record (**Set the code**). The code is never shown again once saved. After 5 wrong codes, the person is locked out for a while; an administrator can unlock them with **Unlock**.

Until the final decision is made, the batch waits for its approval. The e-mail and the server deposit are sent only once, at the final decision. Once approved or rejected, the batch is frozen: no more attachments or approvals.

## What a closed batch contains

When the batch closes, the controller creates a signed folder that contains:

| File | Content |
|---|---|
| `rapport.pdf` | The batch report. |
| `donnees.csv` | The curves of the **Time series** variables. |
| `parametres_resultats.csv` | The parameters and results. |
| `pieces_jointes/` | The attachments added to the batch. |
| `manifest.json` and `manifest.sig` | The list of files with their hash, and the controller's signature. |

The folder is signed with the controller's batch signing key. Any later change to a file can be detected (see "Verify a batch" below). An attachment, approval or annotation added after closing creates a new version of the batch; the previous version is kept.

## Receive batches by e-mail or on a server

### By e-mail

In **Data & Monitoring > People & notifications**, **Batch report** section:

1. Check **Enabled**. The report is sent to the people in the directory each time a batch closes.
2. Check **Attach the signed batch folder (zip: data + PDF)** to attach the complete folder. The PDF is always attached.
3. Set **Maximum size of the attached folder (MB)**. Above this size, the folder is not attached and the e-mail says so.
4. Check **Delete old reports** and set **Retention (days)** to delete old reports from the controller. Signed folders are kept.

### On a file server

On the same page, in the **Deposit on a file server (FTP / SFTP)** section, each signed folder is also deposited on a server, in `<folder>/<installation>/<number>_v<version>.zip`. If the deposit fails, the controller retries automatically.

**1\. Deposit closed batches** — enables the deposit.

**2\. Protocol** — **SFTP (SSH, recommended)**, **FTPS (FTP + TLS)** or **FTP (not encrypted)**.

**3\. Server**, **Port (empty: default)**, **User**, **Password** and **Remote folder** — the server access.

**4\. Server key fingerprint (SHA256:…)** — required for SFTP. Click **Test connection**: the controller reads the fingerprint from the server. Have the server administrator confirm it before saving.

**5\. Passive mode** and **Timeout (seconds)** — from 5 to 300 s.

**6\. Also deposit the batch report (PDF) next to the zip** — also deposits the PDF on its own.

Click **Test connection**: the controller writes and then deletes a test file. Then click **Save deposit settings**.

## View a batch in the Data-Explorer

Open **Data & Monitoring > Data-Explorer** and switch to **Batch** mode.

1. Choose the **Installation** and the period (**Last 1 days** to **Last 365 days**). The search field finds a batch by its number or by the value of a parameter.
2. Click a batch: the chart period aligns with its start and end.
3. Click **Details** to open the batch record, or **Full-screen charts** to enlarge the curves. **Batch list** takes you back to the list.

Here is **Batch** mode with a batch and its record open.

![Data-Explorer in Batch mode: record of a closed batch with approval, annotations and attachments, and the batch curves below](../../monitoring/batches-2.png)

Each batch shows its state, **Running** or **Closed**, and its integrity:

| Integrity | Meaning |
|---|---|
| **Intact** | Signature and hashes verified. |
| **Modified** | The folder no longer matches its signature. |
| **Not sealed** | Running batch: it will be sealed when it closes. |
| **Not verified** | Signature not yet re-verified: open the batch record. |

The batch record gives the start, end and duration, the header, the **Parameters and results** table, the attachments, the approval and the annotations. The **PDF**, **CSV** and **Folder (zip)** buttons at the top of the record download the report, the data and the signed folder.

### Add an attachment

In **Attachments**, click **Upload a file** or drop the file. **20 MB at most**; accepted types: PDF, PNG, JPG, CSV, TXT, JSON, XML, XLSX, DOCX, ODT, ODS. After closing, each addition creates a new version of the batch.

### Approve a batch

On a batch awaiting approval, click **Approve** or **Reject**. Choose your name, type your personal code if the installation requires it, then confirm. A rejection always requires a reason. A drawn signature is possible, but optional.

### Annotate a batch

Batch data is never modified. To report an error or add a remark, click **Annotate**:

- **Comment**: a remark, with an optional time range;
- **Correction**: a correction over a required time range, with the affected variable as an option.

Choose your name in the directory, type the text, then click **Sign and seal the annotation**. The annotation creates a new signed version of the batch; the original measurements stay intact.

### Guest access

With guest access, you can view batches, but you cannot add attachments or annotate.

## Verify a batch

You can prove that a folder or report you received has not been modified. In the Data-Explorer **Batch** mode, click **Verify a batch**, then drop the file (64 MB at most):

- **a ZIP folder**: the result is **authentic** (valid signature, no file modified), **MODIFIED** or **unknown**;
- **a PDF report**: the controller looks for a signed batch that contains exactly this PDF.

To verify a batch from another controller, check **Verify with another box's public key (ZIP)** and paste its public key.

### The signing key

The key that signs batches is managed in **Security > Audit & Logs**, **Batch signing key** section. It is created when the first batch closes. The section shows the public key and its short fingerprint, and offers:

- **Export the public-key registry**: the registry of successive public keys. Dropped into **Verify a batch** (**Public-key registry**), it lets you verify batches signed with an old key;
- **New key**: a new key signs the following batches. Export the registry right afterwards;
- **Export the encrypted private key** and **Import a key**: so that a replacement controller signs with the same key;
- **Make non-exportable** and **Erase the key**.

Each action asks for the administrator password and is recorded in the batch log.

:::danger
**Make non-exportable** is irreversible: the private key can never leave the controller again, not even at the factory, and the following keys will also be non-exportable. Export the encrypted key first if you want to be able to restore it on a replacement controller.
:::

## Delete an installation

Open the installation in the **Batch** tab, click **Delete**, confirm, then click **Save**. Batches already recorded can still be viewed in the Data-Explorer; no new batch is created for this installation.

## Troubleshooting

**No batch appears.** Check that the installation is saved and that its identification variable really changes value. A batch shorter than the **Minimum duration** is ignored. With **Value change**, the values `0` and empty do not create a batch.

**The e-mail or deposit was not sent.** If approval is configured, sending only happens after the final decision. Check that the batch is not waiting for its approval.

**The SFTP deposit fails.** The **Server key fingerprint (SHA256:…)** field is required. Read it again with **Test connection**.

**A signer cannot approve.** In **Visa with personal code** mode, they must be among the **Signers of this step** and have a personal code. After 5 wrong codes, they are locked out: unlock them with **Unlock** in **People & notifications**.

**A verification returns MODIFIED.** At least one file in the folder has changed since it was signed. Compare it with the folder kept on the controller.
