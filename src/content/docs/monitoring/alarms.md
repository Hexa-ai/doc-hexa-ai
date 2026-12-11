---
title: "Alarmes"
description: "Créer les alarmes du HAI-P200-4G (défauts, seuils, incréments de compteur), les suivre en direct ou dans l'historique et trouver leur cause."
sidebar:
  order: 3
---

Le HAI-P200-4G surveille vos variables et lève une alarme quand un défaut apparaît, quand une mesure sort de ses limites ou quand un compteur avance trop ou pas assez. Les alarmes se règlent dans le Data-Plug et se suivent sur la page **Alarms**, en direct ou dans l'historique, avec une analyse de la cause.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Les variables à surveiller, déclarées dans le Data-Plug (voir [Configurer l'acquisition](/acquisition/configuration/)).

## Les trois sortes d'alarmes

Une alarme se règle toujours sur une variable, dans la section **Alarm** de son panneau de détail. Ce que propose la section dépend de la catégorie de la variable :

| Catégorie de la variable | Alarme proposée | Exemple |
|---|---|---|
| **Alarm** | La variable est elle-même l'alarme : active quand elle vaut 1. | Défaut pompe remonté par l'automate. |
| **Measure** (valeur numérique) | Seuils haut et bas : **Very high**, **High**, **Low**, **Very low**. | Température d'un four. |
| **Counter** | Incrément sur une période calendaire : maximum et minimum. | Consommation d'eau par jour. |

Chaque alarme a une gravité, qui s'affiche ainsi sur la page **Alarms** :

| Gravité réglée | Affichage sur la page Alarms |
|---|---|
| **error** | **Critical** |
| **warning** | **Warning** |
| **info** | **Info** |

:::danger
Les alarmes du HAI-P200-4G sont informatives. Elles ne sont pas une fonction de sécurité des personnes ou des machines : un arrêt d'urgence ou un verrouillage doit rester câblé ou confié à un équipement de sécurité dédié.
:::

## Créer une alarme sur un défaut

1. Dans **Data & Monitoring > Data-Plug**, sélectionnez la variable du défaut.
2. Dans le panneau de détail, choisissez la catégorie **Alarm**. La section **Alarm** apparaît.
3. Choisissez l'**Alarm level** : **info**, **warning** ou **error**.
4. Pour une variable booléenne, cochez **Negative logic** si le défaut correspond à la valeur 0 au lieu de 1.
5. Cliquez sur **Save**.

La section **Alarm** suit la catégorie : si vous changez la catégorie de la variable, la section disparaît.

## Créer des seuils sur une mesure

Les seuils s'ajoutent sur une variable de catégorie **Measure** à valeur numérique. Ils ne sont pas proposés pour un booléen, un texte, une date ou une variable à plusieurs cases.

1. Sélectionnez la mesure, puis ajoutez la section **Alarm** dans son panneau de détail.
2. Dans **Alarm thresholds**, cochez les niveaux voulus, par exemple **Enable the high threshold**.
3. Pour chaque niveau, renseignez la **Value**, la **Severity** et, si vous le souhaitez, le **Message**. Laissé vide, le message est généré.
4. Réglez les deux champs communs aux quatre niveaux :
   - **Hysteresis** : marge, dans l'unité de la mesure, que la valeur doit regagner pour que l'alarme disparaisse. Par défaut `0` ;
   - **Delay (s)** : durée pendant laquelle la limite doit rester franchie avant que l'alarme se lève. Par défaut `0`.
5. Cliquez sur **Apply**. Les seuils sont enregistrés tout de suite sur le boîtier, sans passer par le bouton **Save** du configurateur. **Discard** ne les annule pas : pour les retirer, utilisez **Remove**.

Les niveaux doivent respecter l'ordre **Very low** < **Low** < **High** < **Very high**.

Chaque niveau crée une variable d'alarme qui porte le nom de la mesure suivi d'un suffixe : `_HH` (très haut), `_HI` (haut), `_LO` (bas), `_LL` (très bas). Par exemple, le seuil haut de `Four.Temp` s'appelle `Four.Temp_HI`. Ces noms sont rappelés sous **Alarm variables:**.

Voici la section **Alarm** d'une mesure avec ses seuils.

![Data-Plug, panneau de détail de la mesure Vent, section Alarm : seuils Very high, High, Low et Very low activés avec valeur, gravité et message, hystérésis, délai, noms des variables d'alarme et bouton Apply](./alarms-1.png)

## Surveiller un compteur par période

Sur une variable de catégorie **Counter**, la section **Alarm** propose **Period increment alarm**. L'incrément est la somme des avances du compteur depuis le début de la période en cours. Une remise à zéro du compteur compte comme une avance de la nouvelle valeur.

**1\. Period** — **Minute**, **Hour**, **Day**, **Week** (du lundi au dimanche) ou **Month**, à l'heure locale du boîtier. Ce sont des périodes calendaires, pas des fenêtres glissantes.

**2\. Max. increment** — l'alarme se lève dès que l'incrément de la période dépasse cette valeur. Elle disparaît au changement de période.

**3\. Min. increment** — jugé seulement à la fin d'une période complète : l'alarme se lève si l'incrément n'a pas atteint cette valeur. Doit être inférieur au maximum.

**4\. Severity** et **Message** — comme pour les seuils.

Cliquez sur **Apply** : comme les seuils, l'alarme est enregistrée tout de suite, sans passer par **Save**. Les variables d'alarme créées portent les suffixes `_IH` (maximum) et `_IL` (minimum).

## Activer, couper ou conditionner une alarme

Le bloc **Activation** de la section **Alarm** règle trois choses :

- **Alarm active** : **Always**, **Never** ou **By expression**. Une alarme inactive n'est pas évaluée : ni alarme, ni évènement, ni notification. Si elle était active, elle se termine et l'historique l'indique **Disabled**.
- **Notifications active** : **Always**, **Never** ou **By expression**. Sans notification, l'alarme vit normalement sur la page **Alarms** et dans l'historique, mais n'envoie ni e-mail, ni webhook, ni alerte myHexa.
- **Compute the RCA for this alarm** : calcule l'analyse de cause quand l'alarme se lève. Décoché : pas de calcul, pas de pièce jointe dans les notifications, pas de bouton **Root cause**.

Avec **By expression**, tapez une condition booléenne en Structured Text, par exemple `NOT GVL.WeekEnd AND Ligne1.Marche` : l'alarme n'est surveillée que pendant le fonctionnement de la ligne, hors week-end.

Ces réglages s'enregistrent avec le bouton **Save** du configurateur, comme la catégorie et le niveau d'une alarme sur un défaut.

Dans le tableau des variables, la colonne **Activation** signale une alarme désactivée, sans notification ou conditionnelle.

Pour être prévenu d'une alarme par e-mail, SMS ou appel, voir [Notifications](/alerts/notifications/).

## Suivre les alarmes

Ouvrez **Data & Monitoring > Alarms**, ou cliquez sur la cloche en haut de l'écran.

Voici la page **Alarms** en mode **Live**.

![Page Alarms de HAI-OS en mode Live : barre de recherche et filtres de gravité, une alarme en cours avec début, durée, gravité, nom, description et colonne Actions](./alarms-2.png)

### Mode Live

Le mode **Live** affiche les alarmes en cours, mises à jour en direct. Une alarme quitte la liste quand elle disparaît. Les colonnes sont **Start**, **End**, **Duration**, **Severity**, **Alarm**, **Description**, **Acknowledgement** et **Actions**. Une alarme en cours est marquée **Ongoing** dans la colonne **End**.

### Mode History

Le mode **History** affiche les alarmes passées. Choisissez la période : **1 hour**, **24 hours**, **7 days**, **30 days** ou **Period…** pour saisir un début et une fin, puis **Apply**.

La liste **Display** propose deux présentations :

| Affichage | Contenu |
|---|---|
| **By occurrence** | Une ligne par alarme, avec **Start**, **End** et **Duration**. Une alarme encore en cours est marquée **Ongoing**. |
| **Log** | Une ligne par évènement : apparition (**Active**), disparition (**Cleared**) ou suppression (**Suppressed**). |

Si une alarme avait commencé avant le début de la période, sa durée s'affiche comme un minimum (« before … »).

Voici la page **Alarms** en mode **History**, affichage **By occurrence**.

![Page Alarms de HAI-OS en mode History, affichage By occurrence : tableau des alarmes passées avec début, fin, durée, gravité, nom et description, une alarme en cours marquée Ongoing](./alarms-4.png)

### Rechercher, filtrer et exporter

- **Search an alarm…** filtre par nom ou description.
- Les filtres de gravité masquent ou affichent les alarmes **Critical**, **Warning** et **Info**.
- **Export (CSV)** télécharge les lignes affichées.
- **Refresh** relit l'historique.

Deux mentions peuvent apparaître sur une ligne : **Notification off** (l'alarme ne prévient personne) et **Disabled** (l'alarme s'est terminée parce qu'elle a été désactivée, pas parce que la valeur est revenue à la normale).

### Acquitter une alarme

Quand une escalade de notifications est en cours pour une alarme active, le bouton **Acknowledge** apparaît dans la colonne **Actions**. Acquitter arrête l'escalade. La colonne **Acknowledgement** indique ensuite qui a acquitté. Voir [Notifications](/alerts/notifications/) pour régler l'escalade.

### Voir la photo d'une alarme

Si une caméra est associée, le bouton **Photo** affiche l'image prise par la caméra au moment de l'alarme. La photo arrive quelques secondes après l'alarme.

## Trouver la cause d'une alarme

Le bouton **Root cause**, dans la colonne **Actions**, ouvre l'analyse de cause d'une apparition d'alarme. Le boîtier examine les 30 minutes qui précèdent l'alarme et classe les 5 variables qui ont le plus varié, avec leur valeur et leur **Impact**. Des courbes montrent leur évolution et le moment où l'alarme s'est levée.

Voici la fenêtre **Root cause analysis**.

![Fenêtre Root cause analysis de l'alarme Vent_LO : courbes des 30 minutes précédant l'alarme avec le repère Alarm, puis tableau des variables avec valeur et impact](./alarms-3.png)

Le bouton n'apparaît pas si **Compute the RCA for this alarm** est décoché pour cette alarme : la fenêtre affiche alors **Analysis disabled for this alarm.**

## Accès invité

La page **Alarms** peut être ouverte aux invités (voir [Accès invité](/network/guest-access/)). Un invité consulte les modes **Live** et **History**, les filtres et l'analyse de cause. Il peut aussi acquitter une alarme.

## Dépannage

**Une alarme de seuil ne se lève pas.** Vérifiez le **Delay (s)** : la limite doit rester franchie pendant toute cette durée. Vérifiez aussi que **Alarm active** n'est pas sur **Never**, ou que son expression est vraie.

**Une alarme reste affichée alors que la valeur est revenue.** L'**Hysteresis** impose que la valeur revienne en deçà de la limite de cette marge.

**L'alarme apparaît mais personne n'est prévenu.** Vérifiez **Notifications active**, puis les destinataires dans [Notifications](/alerts/notifications/).

**« Saved, but the engine did not take it yet »** après **Apply**. Les seuils sont enregistrés mais le moteur ne les a pas encore pris en compte. Vérifiez que le moteur tourne (bouton **Engine** de la page Data-Plug).

**« Result truncated: shorten the period. »** La période contient trop d'évènements : choisissez une période plus courte.
