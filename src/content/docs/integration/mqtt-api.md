---
title: "API MQTT"
description: "Piloter le HAI-P200-4G et lire ses données par le broker MQTT local : redémarrage, historisation, SMS, valeurs des équipements, alarmes, stockage et position."
sidebar:
  order: 5
---

Le HAI-P200-4G embarque un broker MQTT local. Node-RED et les applications installées sur le boîtier s'y connectent pour lire les valeurs des équipements, envoyer des SMS ou redémarrer le contrôleur. Cette page liste les topics disponibles et le format de leurs messages.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Un client MQTT qui tourne sur le boîtier, par exemple Node-RED (menu **Add-ons**), connecté à `localhost`, port `1883`.

## Contrôler l'alimentation

| Topic | Action |
|---|---|
| `service/reboot` | Redémarre le boîtier. |
| `service/shutdown` | Éteint le boîtier. |

Le contenu du message est ignoré : `1`, `true` ou un message vide conviennent.

## Suspendre l'historisation

| Topic | Action |
|---|---|
| `service/dataplug/record/stop` | Suspend l'enregistrement de l'historique. L'acquisition continue. |
| `service/dataplug/record/start` | Reprend l'enregistrement. |

Le contenu du message est ignoré. Les réglages d'historique de chaque variable ne sont pas modifiés.

:::caution
La suspension n'est pas affichée dans le configurateur, et elle ne survit pas à un redémarrage du boîtier : l'enregistrement reprend alors de lui-même. Si votre flux suspend l'historique pendant une maintenance, publiez `service/dataplug/record/start` à la fin, et republiez `stop` après un redémarrage si la maintenance continue.
:::

## Envoyer et recevoir des SMS

### Envoyer un SMS

Publiez sur `service/sms/send` un message JSON avec le numéro au format international :

```json
{ "number": "+33612345678", "message": "Alerte : niveau cuve bas !" }
```

### Écouter les SMS reçus

Abonnez-vous à `service/sms/received`. Chaque SMS reçu par le boîtier y est publié :

```json
{ "number": "+33612345678", "message": "Texte du SMS reçu" }
```

Exemple d'usage : un flux Node-RED qui répond par SMS à un message contenant « STATUS ».

## Lire les valeurs des équipements

Le Data-Plug publie les valeurs sur le broker local seulement si la publication est activée. Elle est désactivée par défaut, car HAI-OS, l'historique et les alarmes n'en ont pas besoin.

### Activer la publication

1. Ouvrez **Data & Monitoring > Data-Plug**.
2. Cliquez sur le bouton **Engine**.
3. Dans **Publish values to the local MQTT broker**, activez **Publish values to local MQTT broker**.
4. Cliquez sur **Apply**.

Même désactivée, la publication des alarmes continue (voir plus bas).

![Fenêtre Acquisition engine du Data-Plug, bloc Publish values to the local MQTT broker avec l'interrupteur activé, l'intervalle minimal par variable et le bouton Apply](./mqtt-api-1.png)

### Topics des équipements

Les valeurs sont regroupées par équipement, sous le préfixe `hai/<nom du boîtier>`, où le nom est le nom réseau (hostname) du boîtier :

| Topic | Contenu | Retenu |
|---|---|---|
| `hai/<boîtier>/dev/<équipement>/state` | État complet de l'équipement : toutes ses variables. Publié au démarrage, après chaque modification de la configuration et toutes les 60 s. | Oui |
| `hai/<boîtier>/dev/<équipement>/delta` | Seulement les variables qui ont changé, regroupées toutes les 250 ms. Aucun message si rien ne change. | Non |
| `hai/<boîtier>/status` | Disponibilité du Data-Plug : `{"v": 1, "box": "usine-a", "state": "online"}`, ou `"offline"` si le Data-Plug s'arrête. | Oui |

Pour tout recevoir, abonnez-vous à `hai/+/dev/#`. Un client qui se connecte reçoit aussitôt le dernier état complet de chaque équipement, grâce au message retenu.

Un équipement de plus de 1 000 variables, ou dont le message dépasserait 128 Kio, est publié en plusieurs parties : `…/state/1`, `…/state/2`, et ainsi de suite.

### Format d'un message

```json
{
  "v": 1, "box": "usine-a", "dev": "Automate1", "seq": 12345, "kind": "full", "ts": 1764200000123,
  "vars": {
    "Cuve.Niveau":  {"v": 12.5, "ts": 1764200000100, "q": "good", "t": "float", "u": "m", "c": "measure", "l": "default"},
    "Pompe.Marche": {"v": true, "ts": 1764199990000, "q": "good", "t": "bool", "c": "state", "l": "default"}
  }
}
```

| Champ | Contenu |
|---|---|
| `v` | Version du format, toujours `1`. |
| `box`, `dev` | Nom du boîtier et de l'équipement. |
| `seq` | Compteur de messages. Un saut de numéro signale un message perdu : relisez alors le topic `state`. |
| `kind` | `full` sur `state`, `delta` sur `delta`. |
| `ts` | Heure d'envoi, en millisecondes depuis le 1er janvier 1970 (UTC). |
| `part`, `parts` | Présents seulement si l'équipement est publié en plusieurs parties. |
| `vars` | Une entrée par variable, sous son nom. |

Pour chaque variable :

| Champ | Contenu |
|---|---|
| `v` | La valeur. `null` si elle n'est pas un nombre valide. |
| `ts` | Date d'acquisition de la valeur, en millisecondes (UTC). |
| `q` | Qualité : `good`, ou `bad` si la lecture a échoué. |
| `t` | Type : `bool`, `int`, `float` ou `string`. Seulement dans `state`. |
| `u` | Unité, si la variable en a une. Seulement dans `state`. |
| `c` | Catégorie de la variable (ex : `measure`, `state`, `alarm`). |
| `l` | Niveau d'alarme du topic (ex : `default`). |
| `forced` | Présent et à `true` si la valeur est forcée. |

Dans un nœud **mqtt in** de Node-RED, choisissez la sortie **a parsed JSON object** : la valeur d'une variable se lit alors dans `msg.payload.vars["Cuve.Niveau"].v`.

:::caution
Les anciens topics `data/all/…` et `data/favorites/…` ne sont plus publiés. Les flux Node-RED abonnés à `data/all/#` ne reçoivent plus rien : abonnez-les aux topics `hai/<boîtier>/dev/…` et adaptez la lecture de la valeur (`vars[…].v` au lieu de `fields.value`).
:::

## Suivre les alarmes

| Topic | Contenu | Retenu |
|---|---|---|
| `hai/<boîtier>/alarms` | Un message à chaque changement d'état d'une alarme. | Non |
| `hai/<boîtier>/alarms/state` | État actuel de toutes les alarmes. | Oui |

Les alarmes sont publiées même quand **Publish values to local MQTT broker** est désactivé.

Exemple d'événement :

```json
{"v": 1, "box": "usine-a", "seq": 812, "ts": 1764200000123, "alarm": "Cuve.Niveau_SH", "severity": "warning", "state": 1, "kind": "raise", "notify": true}
```

| Champ | Contenu |
|---|---|
| `alarm` | Nom de l'alarme. |
| `severity` | Gravité : `info`, `warning` ou `error`. |
| `state` | `0` = inactive, `1` = active, `2` = suspendue. |
| `kind` | `raise` (apparition), `clear` (disparition) ou `suppress` (suspension). |
| `notify` | `true` si l'événement déclenche une notification. |
| `cause` | Présent seulement dans certains cas, par exemple `disabled` quand l'alarme est désactivée. |

`seq` reprend le numéro du journal d'alarmes du boîtier : si un numéro manque, relisez `alarms/state`.

## Écrire une variable depuis Node-RED

Le Data-Plug ne reçoit pas d'écriture par le broker local. Pour qu'un flux Node-RED écrive une variable, passez par les serveurs du boîtier : connectez le flux au serveur OPC UA ou Modbus TCP du Data-Plug, et autorisez l'écriture de la variable. Voir [Serveurs Modbus TCP et OPC UA](/acquisition/servers/).

## Surveiller le stockage

Le topic `service/storage/status` donne l'occupation de la mémoire interne et de la carte microSD. Il est publié toutes les 5 minutes, en message retenu :

```json
{
  "internal": {"used": 5495607296, "total": 30158270464, "free": 23380758528, "percent": 19.0},
  "external": {"used": 1073741824, "total": 31914983424, "free": 30841241600, "percent": 3.4}
}
```

`used`, `total` et `free` sont en octets. `external` vaut `null` si aucune carte valide n'est montée.

## Connaître la position du boîtier

Le topic `service/location` donne la position estimée du boîtier. Il est publié toutes les heures, en message retenu :

```json
{
  "latitude": 48.8566, "longitude": 2.3522, "accuracy": 1969,
  "source": "cell", "resolved_at": "2026-07-30T14:05:12+0200", "provider": "…"
}
```

| Champ | Contenu |
|---|---|
| `accuracy` | Rayon en mètres dans lequel se trouve le boîtier. Peut valoir `null`. |
| `source` | `cell` : position de la cellule 4G ; `cell-neighbours` : estimée à partir des cellules voisines, moins précise. |
| `resolved_at` | Date de l'estimation, dans le fuseau horaire du boîtier. |
| `provider` | Service de géolocalisation interrogé. |

La position vient du réseau mobile, pas d'un GPS : comptez une précision de quelques centaines de mètres à plusieurs kilomètres. Si la géolocalisation est désactivée, le boîtier efface le message retenu et ne publie plus rien.

## Dépannage

**Aucune valeur sur `hai/…/dev/…`.** La publication est désactivée : activez-la dans le panneau **Engine**. Le panneau signale aussi quand Node-RED est installé sans recevoir de valeurs.

**Un flux Node-RED existant ne reçoit plus rien.** Il est abonné aux anciens topics `data/all/…` : voir l'encadré ci-dessus.

**L'historique a des trous inexpliqués.** Un flux a peut-être publié `service/dataplug/record/stop` sans le `start` correspondant.
