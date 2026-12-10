---
title: "Plannings horaires"
description: "Créer des plannings horaires sur le HAI-P200-4G : semaine type, exceptions, jours fériés, dérogations et pilotage direct d'une sortie."
sidebar:
  order: 6
---

Un planning dit à chaque instant si l'on est « dans le planning » ou « hors planning », à partir d'une semaine type, d'exceptions et d'un calendrier. Il sert à piloter un chauffage, un éclairage ou une pompe selon des horaires. Le calcul se fait dans le HAI-P200-4G : le planning continue de fonctionner sans connexion à Internet ni au portail.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Pour piloter une sortie : une variable écrivable, avec le réglage **Control** activé (voir [Configurer l'acquisition](/acquisition/configuration/)).

## Comment le planning décide

Le résultat d'un planning est toujours un état **On** ou **Off**. Quand plusieurs règles s'appliquent au même moment, la plus forte l'emporte :

| Priorité | Source | Rôle |
|---|---|---|
| 1 (la plus forte) | Dérogation (**override**) | Forçage manuel temporaire, de 1 minute à 7 jours. |
| 2 | Exception (**exception**) | Remplace la semaine type certains jours. |
| 3 | Calendrier (**calendar**) | Jours fériés, congés, fermetures. |
| 4 | Semaine type (**weekly pattern**) | Horaires habituels, jour par jour. |

Le calcul utilise l'heure locale du boîtier, changements d'heure compris. Le fuseau horaire est celui réglé dans HAI-OS pour tout le boîtier. Si l'heure du boîtier n'est pas synchronisée, le planning continue de tourner sur son horloge : un décalage est possible, mais pas un arrêt.

## Créer un planning

1. Dans la ligne de boutons, cliquez sur **Schedules**. La fenêtre **Time schedules** s'ouvre.
2. Saisissez un nom dans **Schedule name**, puis cliquez sur **Create schedule**. Le nom commence par une lettre, suivie de lettres, de chiffres ou de `_`, 32 caractères au maximum.
3. Remplissez la semaine type, et si besoin les exceptions et le calendrier (voir ci-dessous).
4. Cliquez sur **Save** dans le configurateur pour créer le planning sur le boîtier.

Un nouveau planning, un renommage ou un changement de sorties n'est envoyé au boîtier qu'avec le **Save** du configurateur. Une fois le planning créé, ses horaires s'enregistrent avec le bouton **Save** de la fenêtre **Time schedules**, sans redémarrer quoi que ce soit.

![Fenêtre Time schedules : liste des plannings à gauche, état du planning sélectionné, grille de la semaine type avec des plages horaires](./schedules-1.png)

## Remplir la semaine type

L'onglet **Weekly pattern** affiche une grille de 7 jours de 24 heures. Chaque plage colorée est une période « dans le planning ».

- **Créer une plage** : cliquez dans une colonne pour créer une plage d'une heure, ou faites glisser pour choisir sa durée (pas de 15 minutes).
- **Modifier une plage** : cliquez dessus pour la sélectionner, puis faites glisser ses bords. La touche Suppr l'efface, le clic droit ouvre son menu.
- **Saisir au clavier** : **Add a range…** demande le jour, l'heure de début et l'heure de fin.
- **Aller plus vite** : **Workdays 8am–6pm** remplit du lundi au vendredi de 08:00 à 18:00 et vide le week-end, en remplaçant la semaine. **Copy day** recopie un jour : choisissez le jour source, cliquez sur les jours cibles, puis sur **Copy**. Le clic droit sur une plage propose aussi **Copy to Monday–Friday** et **Copy to the whole week**.

Un jour compte au plus 16 plages, qui ne se chevauchent pas. Une plage ne peut pas passer minuit : coupez-la en deux, par exemple 22:00–24:00 le lundi et 00:00–06:00 le mardi.

## Ajouter des exceptions

Une exception remplace la semaine type les jours concernés. Dans l'onglet **Exceptions**, cliquez sur **Add an exception** :

**1\. Name (optional)** — libellé libre, par exemple « Inventaire ».

**2\. Date type** — **A date**, **A date span** (une période), ou **nth weekday of the month** (ex : le premier lundi de chaque mois, le dernier vendredi de décembre).

**3\. Priority** — de 1 (la plus forte) à 16. Quand deux exceptions tombent le même jour, la plus forte l'emporte.

**4\. Effect** — **Off all day**, ou **Replacement ranges** pour saisir les plages de ce jour-là.

Un planning compte au plus 64 exceptions. Une exception l'emporte sur le calendrier : elle peut, par exemple, ouvrir quelques heures un jour férié.

## Gérer le calendrier et les jours fériés

L'onglet **Calendar** regroupe les jours fériés, congés et fermetures. Chaque date ou période est soit hors planning toute la journée, soit dotée de plages de remplacement.

- **Apply French public holidays** : le boîtier calcule lui-même les jours fériés français, pour n'importe quelle année, y compris Pâques, l'Ascension et la Pentecôte. Ces jours sont entièrement hors planning. Cochez en plus **Alsace-Moselle** pour ajouter le Vendredi saint et le 26 décembre. L'aperçu **Computed holidays** liste les dates de l'année, avec **Previous year** et **Next year**.
- **Dates saisies** : ajoutez une date ou une période avec **Add**. Les vacances scolaires ne sont pas calculées : saisissez-les ou importez-les.
- **Import iCal / CSV** et **Export CSV** échangent le calendrier avec un fichier, par exemple un calendrier de congés exporté d'un agenda.
- **Valid until** : date jusqu'à laquelle le calendrier saisi est valable. Une fois cette date passée, le planning affiche **Calendar expired: holidays are no longer applied**. Pensez à ajouter les dates de l'année suivante. Les jours fériés calculés n'expirent jamais.

Le calendrier compte au plus 1 500 dates.

## Piloter une sortie

Un planning peut écrire directement une variable du Data-Plug, par exemple la commande de marche d'un éclairage :

1. Dans la fenêtre **Time schedules**, ouvrez **Settings**.
2. Dans **Outputs**, choisissez la variable dans **Add an output…**. Seules les variables écrivables sont proposées.
3. Cliquez sur **Save** dans le configurateur.

Le boîtier écrit `1` (vrai) à l'entrée dans le planning et `0` (faux) à la sortie. Il écrit seulement quand l'état change, ainsi qu'au démarrage et après une reconnexion de l'équipement. Un échec d'écriture n'arrête pas le planning : il est compté dans la variable `OutputErrors` (voir plus bas).

Une variable ne peut avoir qu'un seul écrivain. Elle ne peut pas être la sortie d'un planning si un programme, une équation (**Driven by equation**) ou un calcul l'écrit déjà : le configurateur refuse l'enregistrement. Pour combiner l'horaire avec d'autres conditions (un défaut, une température), lisez l'état du planning dans un programme ou une équation, au lieu d'utiliser une sortie directe.

:::tip
Exemple d'équation pour la marche d'une pompe : `Schedules.Chauffage.Active AND NOT Pompe1.Defaut`. Voir [Équations et logique](/acquisition/logic/).
:::

## Lire l'état d'un planning

Chaque planning publie des variables en lecture seule sous l'équipement virtuel **Schedules**, visible dans la liste des équipements. Elles s'utilisent comme toute variable : dans une équation, un programme, l'historique ou une alarme.

| Variable | Contenu |
|---|---|
| `Schedules.<Nom>.Active` | Vrai quand on est dans le planning. |
| `Schedules.<Nom>.Source` | Règle qui décide en ce moment, sous forme de code numérique. |
| `Schedules.<Nom>.SourceText` | La même règle en texte : `week`, `exception`, `calendar` ou `override`. |
| `Schedules.<Nom>.NextChange` | Date du prochain changement d'état. |
| `Schedules.<Nom>.RemainingMin` | Minutes restantes avant ce changement, `-1` s'il n'y en a pas de prévu. |
| `Schedules.<Nom>.OverrideActive` | Vrai pendant une dérogation. |
| `Schedules.<Nom>.OverrideEnd` | Fin de la dérogation en cours. |
| `Schedules.<Nom>.Version` | Numéro de la version enregistrée. |
| `Schedules.<Nom>.CalendarValidUntil` | Date de fin de validité du calendrier saisi. |
| `Schedules.<Nom>.OutputErrors` | Nombre d'écritures de sortie en échec. |
| `Schedules.<Nom>.OutputLastError` | Texte de la dernière erreur d'écriture. |

Le haut de la fenêtre **Time schedules** affiche les mêmes informations : **Schedule state**, **Source**, **Next change** et **Time left**.

## Forcer temporairement un planning

Une dérogation impose un état pendant une durée choisie, sans modifier les horaires. Exemple : prolonger le chauffage pour une réunion tardive.

1. Ouvrez le planning dans **Time schedules**.
2. Dans **Force for**, choisissez la durée : **1 hour**, **4 hours**, **8 hours**, **24 hours** ou **7 days**.
3. Cliquez sur **Force on** ou **Force off**.

La dérogation l'emporte sur toutes les autres règles. Elle est journalisée et survit à un redémarrage du boîtier. Le bandeau **Override … in progress** indique le temps restant. Cliquez sur **Cancel override** pour l'arrêter avant la fin.

## Retrouver une version précédente

Le bouton **History**, en bas de la fenêtre, liste les versions enregistrées du planning (les 20 dernières). Cliquez sur **Restore** pour revenir à l'une d'elles : la restauration crée une nouvelle version.

**Discard changes** annule les modifications non enregistrées.

## Choisir d'où le planning se modifie

Dans **Settings**, **Edit mode** décide qui peut modifier les horaires :

- **Local (box)** : seulement depuis le boîtier ;
- **Portal** : seulement depuis le portail myHexa ;
- **Both** : des deux côtés ; la dernière modification l'emporte.

<!-- À VÉRIFIER : le boîtier accepte les modifications venues du portail (Remote management activé), mais l'écran de modification des plannings existe-t-il dans myHexa ? -->

En mode **Portal**, l'édition est désactivée sur le boîtier. Le mode lui-même ne se change que depuis le boîtier.

## Supprimer un planning

Sélectionnez le planning, cliquez sur **Delete** et confirmez, puis cliquez sur **Save** dans le configurateur.

:::caution
Supprimer un planning supprime aussi ses horaires et son historique de versions. Un planning recréé sous le même nom repart vide.
:::

## Dépannage

**La sortie n'est pas écrite.** Vérifiez que la variable est écrivable et que son réglage **Control** est activé. Consultez `Schedules.<Nom>.OutputLastError`.

**Le configurateur refuse d'enregistrer la sortie.** La variable est déjà écrite par un programme, une équation ou un calcul. Retirez-la des sorties et lisez `Schedules.<Nom>.Active` dans la logique.

**Le planning ne respecte pas un jour férié.** Vérifiez que **Apply French public holidays** est coché, et qu'aucune exception n'ouvre ce jour-là.

**Les congés ne sont plus appliqués.** Le calendrier a expiré : la date **Valid until** est passée. Ajoutez les dates de la nouvelle période.

**Les horaires sont décalés d'une heure.** Vérifiez le fuseau horaire et la synchronisation de l'heure du boîtier.
