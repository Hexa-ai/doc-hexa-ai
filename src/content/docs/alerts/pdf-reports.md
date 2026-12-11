---
title: "Rapports PDF"
description: "Retrouver sur le HAI-P200-4G les rapports PDF journaliers, hebdomadaires et de lots : filtre par type, ouverture, téléchargement et suppression."
sidebar:
  order: 3
---

Le HAI-P200-4G garde une copie de chaque rapport PDF qu'il produit : rapports journaliers, rapports hebdomadaires et rapports de lots. La page **PDF Reports** les regroupe au même endroit. Vous les retrouvez sans passer par votre messagerie, et vous les ouvrez ou les téléchargez à tout moment.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Les rapports voulus activés : rapports journaliers et hebdomadaires dans **Data & Monitoring > People & notifications**, rapports de lots par une installation de lots (voir [Gestion des lots](/monitoring/batches/)).

## Les trois types de rapports

| Type | Produit | Réglé dans |
|---|---|---|
| **Daily report** | Chaque jour, à l'heure choisie. | **People & notifications > Report Settings > Daily Report** |
| **Weekly report** | Chaque semaine, au jour et à l'heure choisis. | **People & notifications > Report Settings > Weekly Report** |
| **Batch report** | À la clôture de chaque lot. | Onglet **Batch** du Data-Plug |

Les rapports journaliers et hebdomadaires contiennent les variables cochées dans la colonne **Rep.** du tableau des variables du Data-Plug, 10 au plus (voir [Configurer l'acquisition](/acquisition/configuration/)).

## Régler les rapports journaliers et hebdomadaires

Dans **Data & Monitoring > People & notifications**, section **Report Settings**, chaque rapport a ses propres réglages :

**1\. Enabled** — active le rapport. Il est envoyé par e-mail aux destinataires de la page.

**2\. Send Day** — rapport hebdomadaire seulement : le jour d'envoi.

**3\. Send Time (HH:MM)** — l'heure d'envoi, à l'heure locale du boîtier.

**4\. Attach CSV export** — joint un fichier CSV des variables du rapport.

**5\. Delete old reports** et **Retention (days)** — supprime du boîtier les rapports plus anciens que ce nombre de jours.

Les boutons **Send Test Daily Report** et **Send Test Weekly Report** produisent et envoient tout de suite un rapport d'essai. Il apparaît dans la page **PDF Reports** avec la mention **test**.

## Consulter les rapports

Ouvrez **Data & Monitoring > PDF Reports**. Les rapports sont listés du plus récent au plus ancien.

Voici la page **PDF Reports** filtrée sur les lots.

![Page PDF Reports de HAI-OS : filtre All, Daily, Weekly, Batches réglé sur Batches, tableau des rapports de lots avec numéro, nom, début, fin, durée, état et boutons d'action](./pdf-reports-1.png)

1. Choisissez le type : **All**, **Daily**, **Weekly** ou **Batches**.
2. Repérez le rapport dans le tableau. Les colonnes dépendent du type :
   - rapports journaliers et hebdomadaires : **Type** et **Period** ;
   - rapports de lots : **No.**, **Name** (avec l'installation), **Start**, **End**, **Duration** et **Status**.
3. Utilisez les boutons de la colonne **Actions** :
   - **Open** : ouvre le PDF dans un nouvel onglet (rapports journaliers et hebdomadaires) ;
   - **Download PDF** : télécharge le PDF ;
   - **Open in Data Explorer** : ouvre le lot dans le mode **Batch** du Data-Explorer (rapports de lots).

**Refresh** relit la liste.

Un lot en cours n'apparaît pas : son rapport est produit à la clôture. La colonne **Status** d'un rapport de lot vaut **Ready**, **In progress** (rapport en cours de production) ou **Error**.

Les rapports de lots produits par l'ancien Data-Plug restent listés avec la mention **old format**.

## Supprimer un rapport

Cliquez sur **Delete** dans la colonne **Actions**, puis confirmez. Le PDF est effacé du boîtier.

Seuls les rapports journaliers, hebdomadaires et les rapports de lots de l'ancien format se suppriment ici. Un rapport de lot fait partie du dossier signé du lot : il ne se supprime pas depuis cette page.

## Accès invité

La page **PDF Reports** peut être ouverte aux invités (voir [Accès invité](/network/guest-access/)). Dans **Security > Password Manager**, sous la case de la page, cochez les types que les invités peuvent voir : **Daily reports**, **Weekly reports**, **Batch reports**.

Un invité voit la mention **Guest mode: read only.** Il ouvre et télécharge les rapports, mais ne peut pas les supprimer.

## Dépannage

**Le filtre Batches n'apparaît pas.** Le filtre n'affiche que les types ouverts. Pour un invité, vérifiez que **Batch reports** est coché.

**« Data-Plug engine unavailable: batch reports are not listed. »** Le moteur du Data-Plug est arrêté : seuls les rapports journaliers et hebdomadaires sont listés. Vérifiez le bouton **Engine** de la page Data-Plug.

**Un rapport de lot reste « In progress » ou passe en « Error ».** Le rapport du lot n'a pas pu être produit. Ouvrez le lot avec **Open in Data Explorer** pour consulter ses données.

**Un ancien rapport a disparu.** Vérifiez la **Retention (days)** du type de rapport : les rapports plus anciens sont effacés automatiquement.
