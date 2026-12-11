---
title: "Gestion des lots"
description: "Suivre chaque lot de production : déclenchement, variables gardées, rapport PDF signé, visa, envoi par e-mail ou FTP et vérification d'un lot."
sidebar:
  order: 2
---

Un lot est une période de production identifiée par un numéro : une cuisson, une charge de four, un cycle de lavage. Le HAI-P200-4G détecte le début et la fin de chaque lot à partir d'une variable, garde les courbes et les valeurs utiles, et produit à la clôture un dossier signé avec un rapport PDF. Servez-vous des lots quand vous devez prouver, lot par lot, comment un produit a été fabriqué.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Une variable qui identifie le lot : un numéro de lot écrit par l'automate, ou un booléen vrai pendant toute la durée du lot.
- Pour l'envoi par e-mail : un serveur d'envoi configuré et des destinataires dans **Data & Monitoring > People & notifications**.

## Comment le boîtier découpe les lots

Chaque machine suivie est une **installation**. Une installation a sa propre variable d'identification et son propre déclencheur. Plusieurs installations peuvent avoir des lots en cours en même temps, sans lien entre elles.

| Déclencheur | Début du lot | Fin du lot | Numéro du lot |
|---|---|---|---|
| **Value change** | La variable prend une nouvelle valeur. | La variable change à nouveau : le lot suivant commence au même instant. Les valeurs `0` ou vide ferment le lot sans en ouvrir un autre. | La valeur de la variable. |
| **Boolean** | La variable passe à vrai. | La variable repasse à faux. | Numéro automatique : `<installation>-00001`, `<installation>-00002`… |

Un lot plus court que la **Minimum duration** est ignoré : aucun enregistrement, aucun dossier. Cela évite de créer des lots sur un rebond ou une erreur de saisie.

La variable d'identification n'est prise en compte que si sa valeur est valide. Si la liaison avec l'automate est perdue, le lot en cours continue. Après un redémarrage du boîtier, le lot en cours reprend si la variable n'a pas changé.

## Créer une installation

Les installations se règlent dans l'onglet **Batch** de la page **Data & Monitoring > Data-Plug**.

1. Ouvrez l'onglet **Batch**, puis cliquez sur **Installation**.
2. Renseignez les champs ci-dessous.
3. Ajoutez les variables à garder avec chaque lot (section suivante).
4. Cliquez sur **Save**.

**1\. Name** — nom de l'installation, affiché dans le Data-Explorer et dans le rapport. Obligatoire.

**2\. Description** — texte libre, facultatif.

**3\. Identification variable** — la variable qui porte le numéro du lot : variable acquise, interne, calculée ou publiée par la logique. Les variables système et de diagnostic ne sont pas proposées.

**4\. Trigger** — **Value change** ou **Boolean**, voir le tableau ci-dessus.

**5\. Minimum duration** — durée minimale d'un lot. Par défaut **60 s**, au plus 7 jours.

Voici l'onglet **Batch** avec une installation ouverte.

![Onglet Batch du configurateur Data-Plug : liste des installations à gauche, réglages General, Batch identification et Variables d'une installation à droite](./batches-1.png)

:::note
Si vous utilisiez déjà la case « variable de lot » de l'ancien Data-Plug, cette variable devient automatiquement l'installation « Installation 1 ». Elle est enregistrée au prochain **Save**.
:::

## Choisir les variables gardées avec chaque lot

Cliquez sur **Add variables**, cochez les variables, puis cliquez sur **Add**. Pour chaque variable, cochez une ou plusieurs natures :

| Nature | Ce qui est gardé |
|---|---|
| **Time series** | La courbe pendant tout le lot. |
| **Parameter** | La valeur lue au début du lot, par exemple une consigne. |
| **Result** | La valeur lue à la fin du lot, par exemple une mesure finale. |

Trois réglages complètent chaque ligne :

- **Header** : la variable s'affiche en tête de la fiche du lot et du rapport. **5 variables au plus** par installation.
- **Group** : nom de la section où la variable apparaît dans le tableau des paramètres et résultats. Vide : liste unique.
- **Plot** : type de tracé dans le rapport PDF, pour une variable **Time series**. **Auto** choisit **Counter** pour un compteur, **States** pour un booléen ou un texte, **Curve** sinon.

Une même variable peut appartenir à plusieurs installations.

## Régler le rapport du lot

Les sections suivantes de l'installation règlent le contenu du rapport PDF.

**Alarms in the report** — cochez les gravités (**Error**, **Warning**, **Info**) des alarmes à lister dans le rapport. Sont reprises les alarmes des équipements de l'installation levées pendant le lot ou déjà actives à son début. Aucune case cochée : pas de résumé des alarmes.

**Alarm markers on curves** — les alarmes figurent toujours dans un bandeau « Alarm timeline ». Cochez cette case pour ajouter aussi un triangle sur les courbes à chaque début d'alarme.

**Batch context** — jusqu'à **8 variables** qui décrivent le lot : référence de pièce, ordre de fabrication, opérateur, recette. Le boîtier les lit au début **et** à la fin du lot et imprime les deux valeurs dans le rapport. Vous voyez ainsi si l'une d'elles a changé en cours de lot.

**Report** — **Report title** et **Compliance text (end of report)**, par exemple « Traitement conforme au cahier des charges ».

**Company identity (all installations)** — nom de l'entreprise, adresse, contact et logo (PNG ou JPEG, 256 Ko au plus). Ces informations sont imprimées en haut de chaque rapport. Elles sont figées dans chaque lot à sa clôture : les modifier ne change pas les lots déjà clos.

## Faire viser les lots

Le visa oblige une ou deux personnes à approuver ou rejeter chaque lot clos. Il se règle dans la section **Batch visa** de l'installation.

**1\. Nombre d'étapes** — **Disabled**, **1 step** ou **2 steps in a row**.

**2\. Mode** — **Free visa** : le signataire tape son nom ou le choisit dans la liste, sans code. **Visa with personal code** : le signataire choisit son nom et tape son code de visa personnel.

**3\. Name of step** — nom de chaque étape, par exemple « Contrôle qualité » puis « Libération ».

**4\. Signers of this step** — les personnes autorisées à viser. Obligatoire en mode avec code, facultatif en visa libre.

Les signataires et leur code personnel se gèrent dans **Data & Monitoring > People & notifications**, sur la fiche de chaque personne (**Set the code**). Le code n'est plus jamais affiché après son enregistrement. Après 5 codes faux, la personne est bloquée un moment ; un administrateur peut la débloquer avec **Unlock**.

Tant que la décision finale n'est pas prise, le lot attend son visa. L'e-mail et le dépôt sur serveur ne partent qu'une fois, à la décision finale. Une fois approuvé ou rejeté, le lot est figé : plus de pièce jointe ni de visa.

## Ce que contient un lot clos

À la clôture, le boîtier crée un dossier signé qui contient :

| Fichier | Contenu |
|---|---|
| `rapport.pdf` | Le rapport du lot. |
| `donnees.csv` | Les courbes des variables **Time series**. |
| `parametres_resultats.csv` | Les paramètres et résultats. |
| `pieces_jointes/` | Les pièces jointes ajoutées au lot. |
| `manifest.json` et `manifest.sig` | La liste des fichiers avec leur empreinte, et la signature du boîtier. |

Le dossier est signé avec la clé de signature des lots du boîtier. Toute modification d'un fichier après coup se détecte (voir « Vérifier un lot » plus bas). Une pièce jointe, un visa ou une annotation ajoutés après la clôture créent une nouvelle version du lot ; la version précédente est conservée.

## Recevoir les lots par e-mail ou sur un serveur

### Par e-mail

Dans **Data & Monitoring > People & notifications**, section **Batch report** :

1. Cochez **Enabled**. Le rapport part aux personnes de l'annuaire à chaque clôture de lot.
2. Cochez **Attach the signed batch folder (zip: data + PDF)** pour joindre le dossier complet. Le PDF est toujours joint.
3. Réglez **Maximum size of the attached folder (MB)**. Au-delà, le dossier n'est pas joint et l'e-mail le signale.
4. Cochez **Delete old reports** et réglez **Retention (days)** pour supprimer les anciens rapports du boîtier. Les dossiers signés sont conservés.

### Sur un serveur de fichiers

Dans la même page, section **Deposit on a file server (FTP / SFTP)**, chaque dossier signé est aussi déposé sur un serveur, dans `<dossier>/<installation>/<numéro>_v<version>.zip`. En cas d'échec, le boîtier réessaie automatiquement.

**1\. Deposit closed batches** — active le dépôt.

**2\. Protocol** — **SFTP (SSH, recommended)**, **FTPS (FTP + TLS)** ou **FTP (not encrypted)**.

**3\. Server**, **Port (empty: default)**, **User**, **Password** et **Remote folder** — l'accès au serveur.

**4\. Server key fingerprint (SHA256:…)** — obligatoire en SFTP. Cliquez sur **Test connection** : le boîtier lit l'empreinte sur le serveur. Faites-la confirmer par l'administrateur du serveur avant d'enregistrer.

**5\. Passive mode** et **Timeout (seconds)** — de 5 à 300 s.

**6\. Also deposit the batch report (PDF) next to the zip** — dépose aussi le PDF seul.

Cliquez sur **Test connection** : le boîtier écrit puis efface un fichier de test. Cliquez ensuite sur **Save deposit settings**.

## Consulter un lot dans le Data-Explorer

Ouvrez **Data & Monitoring > Data-Explorer** et passez en mode **Batch**.

1. Choisissez l'**Installation** et la période (**Last 1 days** à **Last 365 days**). Le champ de recherche trouve un lot par son numéro ou par la valeur d'un paramètre.
2. Cliquez sur un lot : la période du graphique se cale sur son début et sa fin.
3. Cliquez sur **Details** pour ouvrir la fiche du lot, ou sur **Full-screen charts** pour agrandir les courbes. **Batch list** ramène à la liste.

Voici le mode **Batch** avec un lot ouvert et sa fiche.

![Data-Explorer en mode Batch : fiche d'un lot clos avec visa, annotations et pièces jointes, et courbes du lot en dessous](./batches-2.png)

Chaque lot affiche son état, **Running** ou **Closed**, et son intégrité :

| Intégrité | Signification |
|---|---|
| **Intact** | Signature et empreintes vérifiées. |
| **Modified** | Le dossier ne correspond plus à sa signature. |
| **Not sealed** | Lot en cours : il sera scellé à sa clôture. |
| **Not verified** | Signature pas encore revérifiée : ouvrez la fiche du lot. |

La fiche du lot donne les début, fin et durée, l'en-tête, le tableau **Parameters and results**, les pièces jointes, le visa et les annotations. Les boutons **PDF**, **CSV** et **Folder (zip)** en haut de la fiche téléchargent le rapport, les données et le dossier signé.

### Ajouter une pièce jointe

Dans **Attachments**, cliquez sur **Upload a file** ou déposez le fichier. **20 Mo au plus** ; types acceptés : PDF, PNG, JPG, CSV, TXT, JSON, XML, XLSX, DOCX, ODT, ODS. Après la clôture, chaque ajout crée une nouvelle version du lot.

### Viser un lot

Sur un lot en attente de visa, cliquez sur **Approve** ou **Reject**. Choisissez votre nom, tapez votre code personnel si l'installation l'exige, puis confirmez. Un rejet demande obligatoirement un motif. Une signature dessinée est possible, facultative.

### Annoter un lot

Les données d'un lot ne se modifient jamais. Pour signaler une erreur ou ajouter une remarque, cliquez sur **Annotate** :

- **Comment** : une remarque, avec une plage horaire facultative ;
- **Correction** : une correction sur une plage horaire obligatoire, avec la variable concernée en option.

Choisissez votre nom dans l'annuaire, tapez le texte, puis cliquez sur **Sign and seal the annotation**. L'annotation crée une nouvelle version signée du lot ; les mesures d'origine restent intactes.

### Accès invité

En accès invité, vous consultez les lots, mais vous ne pouvez ni ajouter de pièce jointe ni annoter.

## Vérifier un lot

Vous pouvez prouver qu'un dossier ou un rapport reçu n'a pas été modifié. Dans le mode **Batch** du Data-Explorer, cliquez sur **Verify a batch**, puis déposez le fichier (64 Mo au plus) :

- **un dossier ZIP** : le résultat est **authentic** (signature valide, aucun fichier modifié), **MODIFIED** ou **unknown** ;
- **un rapport PDF** : le boîtier cherche un lot signé qui contient exactement ce PDF.

Pour vérifier le lot d'un autre boîtier, cochez **Verify with another box's public key (ZIP)** et collez sa clé publique.

### La clé de signature

La clé qui signe les lots se gère dans **Security > Audit & Logs**, section **Batch signing key**. Elle est créée à la clôture du premier lot. La section affiche la clé publique et son empreinte courte, et propose :

- **Export the public-key registry** : le registre des clés publiques successives. Déposé dans **Verify a batch** (**Public-key registry**), il permet de vérifier les lots signés avec une ancienne clé ;
- **New key** : une nouvelle clé signe les lots suivants. Exportez le registre juste après ;
- **Export the encrypted private key** et **Import a key** : pour qu'un boîtier de remplacement signe avec la même clé ;
- **Make non-exportable** et **Erase the key**.

Chaque action demande le mot de passe administrateur et s'inscrit dans le journal des lots.

:::danger
**Make non-exportable** est irréversible : la clé privée ne pourra plus jamais sortir du boîtier, même en usine, et les clés suivantes resteront elles aussi non exportables. Exportez d'abord la clé chiffrée si vous voulez pouvoir la reprendre sur un boîtier de remplacement.
:::

## Supprimer une installation

Ouvrez l'installation dans l'onglet **Batch**, cliquez sur **Delete**, confirmez, puis cliquez sur **Save**. Les lots déjà enregistrés restent consultables dans le Data-Explorer ; aucun nouveau lot n'est créé pour cette installation.

## Dépannage

**Aucun lot n'apparaît.** Vérifiez que l'installation est enregistrée et que sa variable d'identification change vraiment de valeur. Un lot plus court que la **Minimum duration** est ignoré. Avec **Value change**, les valeurs `0` et vide ne créent pas de lot.

**L'e-mail ou le dépôt n'est pas parti.** Si un visa est configuré, l'envoi n'a lieu qu'après la décision finale. Vérifiez que le lot n'attend pas son visa.

**Le dépôt SFTP échoue.** Le champ **Server key fingerprint (SHA256:…)** est obligatoire. Relisez-le avec **Test connection**.

**Un signataire ne peut pas viser.** En mode **Visa with personal code**, il doit faire partie des **Signers of this step** et avoir un code personnel. Après 5 codes faux, il est bloqué : débloquez-le avec **Unlock** dans **People & notifications**.

**Une vérification donne MODIFIED.** Au moins un fichier du dossier a changé depuis sa signature. Comparez avec le dossier conservé sur le boîtier.
