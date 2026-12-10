---
title: "Historisation des données"
description: "Choisir ce que le HAI-P200-4G enregistre pour chaque variable, ce qui part vers myHexa, combien de temps les données sont gardées et où elles sont stockées."
sidebar:
  order: 7
---

Le Data-Plug enregistre l'historique de vos variables sur le HAI-P200-4G. Un seul réglage par variable décide à la fois de ce que le boîtier garde et de ce qu'il envoie au portail myHexa. Cette page explique comment choisir ce réglage, et comment le boîtier conserve les données.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Des variables configurées dans le Data-Plug (voir [Configurer l'acquisition](/acquisition/configuration/)).

## Ce que le boîtier enregistre

Le réglage **History** d'une variable ne concerne que l'enregistrement. Les valeurs en direct, les alarmes et la logique utilisent toujours la valeur lue, à la cadence de lecture de l'équipement, quel que soit ce réglage.

Le boîtier garde deux sortes de données :

- les **valeurs détaillées**, telles qu'enregistrées selon le réglage de chaque variable : conservées 30 jours par défaut ;
- des **moyennes par minute, par heure et par jour**, calculées automatiquement : celles par minute sont conservées 365 jours, celles par heure et par jour sans limite de durée.

Le [Data-Explorer](/monitoring/data-explorer/) lit ces données directement sur le boîtier, sans connexion Internet.

## Choisir le mode d'enregistrement

Le mode d'enregistrement se règle dans le panneau de détail de la variable, réglage **History**. Il y a quatre modes :

| Mode | Ce qui est enregistré | Pour quelles variables |
|---|---|---|
| **Off** | Rien. | Variables utiles en direct seulement. |
| **On change** | Une valeur quand elle a varié de plus d'un seuil, au plus une fois par période minimale. | La plupart des mesures, les états, les alarmes. |
| **Periodic** | Une valeur par période : dernière valeur, moyenne, minimum ou maximum sur la période. | Mesures à suivre à intervalle fixe. |
| **On event** | Une valeur à chaque front montant d'une condition (passage de faux à vrai). | Relevés à un instant précis : fin de cycle, début de lot. |

Le réglage **History** se présente ainsi dans le panneau de détail.

![Réglage History d'une mesure numérique dans le panneau de détail : mode On change, période minimale, rafraîchissement, seuil de variation et case Record only if](./history-1.png)

Une variable nouvelle est en **On change** par défaut : au plus une valeur toutes les 10 secondes pour une valeur numérique, à chaque changement pour un booléen, un texte, un état, une alarme, une variable interne ou calculée.

### Réglages du mode On change

**1\. Minimum period (s)** — délai minimal entre deux valeurs enregistrées. Par défaut 10 s pour une valeur numérique, 0 pour un booléen. Ce champ n'existe pas pour un texte.

**2\. Record when the value changes by more than (unité)** — seuil de variation, dans l'unité de la variable. Ce champ n'apparaît que pour une mesure ou un compteur numérique lu sur un équipement : il est absent pour un booléen, un texte, une variable en catégorie **State** ou **Alarm**, et une variable interne ou calculée, qui sont enregistrés à chaque changement. Pour les autres : une valeur n'est enregistrée que si elle s'écarte de plus de ce seuil de la dernière valeur enregistrée. Par exemple `0.5` pour une température en °C. `0` enregistre tout changement.

**3\. Refresh (s, 0 = never)** — enregistre la valeur au moins à ce rythme, même si elle ne change pas. Ce délai doit être supérieur ou égal à la période minimale.

### Réglages du mode Periodic

**1\. Period (s)** — une valeur par période ; `0` enregistre à chaque lecture.

**2\. Value kept** — valeur retenue sur la période : **Last**, **Average**, **Minimum** ou **Maximum**. Comme le seuil de variation, ce choix n'apparaît que pour une mesure ou un compteur numérique lu sur un équipement.

### Réglage du mode On event

**Trigger** — expression booléenne (une variable booléenne seule suffit, ex : `Solar.WakeUp`). Une valeur est enregistrée à chaque passage de faux à vrai, rien au passage de vrai à faux. Pour enregistrer quand `x` repasse à faux, écrivez `NOT x`.

Les variables qui ont exactement le même déclencheur sont enregistrées au même instant, avec le même horodatage. Rien n'est enregistré entre deux événements, et un déclencheur déjà vrai au démarrage ne compte pas comme un front.

### Enregistrer sous condition

Dans tous les modes sauf **Off**, la case **Record only if** limite l'enregistrement à une condition, par exemple `Line1.Running AND GVL.BatchActive` :

- tant que la condition est fausse, rien n'est enregistré ni envoyé au portail ;
- quand elle devient vraie, une première valeur est enregistrée tout de suite ;
- quand elle redevient fausse, une dernière valeur clôt la série.

La condition s'écrit en Structured Text ou en Ladder. Elle n'a aucun effet sur les valeurs en direct, la logique et les alarmes.

### Cas particuliers

- **Texte** : une valeur à chaque changement, 255 caractères au maximum (la suite est coupée et signalée). Le rafraîchissement est possible ; il n'y a ni seuil, ni moyenne. Les textes se consultent dans la vue **Table** du Data-Explorer.
- **Date** : enregistrée comme une vraie date (UTC) à chaque changement, affichée en heure locale dans la vue **Table** du Data-Explorer et dans l'export CSV.
- **Tableau** : cochez les cellules à enregistrer dans la section **Array** de la variable.
- **Variables privées de la logique** : une variable interne à un programme qui n'est pas publiée ne peut pas être historisée. Publiez-la pour enregistrer son historique.

## Envoyer l'historique à myHexa

Les valeurs en direct sont toujours visibles dans myHexa. Pour envoyer aussi l'historique d'une variable au portail, cochez **Send history to myHexa** dans la section **myHexa and reports** de son panneau de détail.

L'historique envoyé suit le même réglage **History** que l'historique local : une variable en **Off** n'envoie rien.

Le nombre de variables envoyées est limité par le portail myHexa : 100 par défaut. Le compteur **Portal: n / max** indique où vous en êtes. Pour une variable tableau, chaque cellule cochée compte.

:::caution
Au-delà de la limite du portail, le boîtier refuse d'appliquer la configuration. Décochez **Send history to myHexa** sur des variables avant d'enregistrer.
:::

## Régler plusieurs variables à la fois

Sélectionnez les lignes dans le tableau : le panneau **Bulk edit** propose le réglage **History** pour toute la sélection. **Leave unchanged** laisse le réglage de chaque variable tel quel. Les variables pour lesquelles le réglage n'est pas possible sont ignorées et comptées.

La colonne **History** du tableau résume le réglage de chaque variable : **Δ** pour **On change**, la période pour **Periodic**, **P** quand l'historique est envoyé au portail.

## Réglages généraux de l'historique

Ouvrez **More > History settings** :

**1\. Write to disk every (min)** — de 5 à 15 minutes, 15 par défaut. Les valeurs sont regroupées en mémoire puis écrites sur le disque à cette fréquence. Une période longue ménage la mémoire flash ; une coupure de courant fait perdre au plus une période.

**2\. Keep detailed data (days)** — durée de conservation des valeurs détaillées, 30 jours par défaut. `0` = sans limite de durée.

**3\. Disk quota (MB)** — place maximale de l'historique. `0` = 30 % de la partition où il est stocké.

**4\. Portal limit (variables)** — nombre maximal de variables envoyées au portail. Cette limite est fixée par myHexa ; elle est affichée à titre d'information.

Cliquez sur **Apply**, puis sur **Save**.

![Fenêtre History settings : fréquence d'écriture sur le disque, durée de conservation des données détaillées, quota de disque et limite du portail](./history-2.png)

Quand le quota est atteint, le boîtier supprime les données les plus anciennes dans cet ordre : valeurs détaillées, moyennes par minute, événements et textes, moyennes par heure. Les moyennes par jour ne sont jamais supprimées par le quota.

## Où l'historique est stocké

L'emplacement est choisi au démarrage du boîtier :

- si une carte microSD est présente et montée, l'historique est enregistré sur la carte ;
- sinon, il est enregistré dans la mémoire interne.

:::caution
L'historique n'est jamais copié d'un emplacement à l'autre. Si vous insérez ou retirez la carte microSD, les nouvelles valeurs sont enregistrées au nouvel emplacement à partir du démarrage suivant, et l'historique de l'ancien emplacement n'est plus affiché dans le Data-Explorer.
:::

## Exporter les données

Pour récupérer l'historique dans un tableur, utilisez le bouton **Export CSV** du [Data-Explorer](/monitoring/data-explorer/) : il télécharge la période affichée.

## Dépannage

**Une variable n'a pas d'historique dans le Data-Explorer.** Vérifiez que son réglage **History** n'est pas **Off**, et qu'aucune condition **Record only if** ne reste fausse.

**La configuration est refusée à l'enregistrement.** Si le compteur **Portal: n / max** dépasse la limite, décochez **Send history to myHexa** sur des variables.

**L'historique d'avant une intervention a disparu.** Vérifiez si la carte microSD a été insérée ou retirée : l'historique reste sur le support où il a été écrit.
