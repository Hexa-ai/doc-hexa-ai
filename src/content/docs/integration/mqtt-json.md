---
title: "Sortie MQTT JSON"
description: "Publier les variables du HAI-P200-4G vers un broker MQTT en JSON : réglages, topics, format par variable ou groupé, et écriture à distance."
sidebar:
  order: 2
---

Le connecteur MQTT JSON publie les variables du Data-Plug vers votre broker MQTT, dans un format JSON lisible par n'importe quel outil : Node-RED, une base de données, un script ou une application maison. Il peut aussi recevoir des écritures depuis le broker. Les réglages communs aux deux connecteurs (activation, choix des variables, rattrapage après coupure, TLS) sont décrits dans [Store & Forward](/integration/store-and-forward/).

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Un broker MQTT joignable depuis le boîtier.
- Le connecteur MQTT JSON activé (voir [Store & Forward](/integration/store-and-forward/)).

## Régler la publication

Dans **Servers > MQTT JSON**, sous la connexion au broker :

**1\. Topic prefix** — début de tous les topics publiés. Par défaut `hai/<nom du boîtier>`, où le nom est le nom réseau (hostname) du boîtier, par exemple `hai/usine-a`. Les caractères `+` et `#` sont remplacés par `_`.

**2\. QoS** — `0`, `1` ou `2`, par défaut `1`. Les messages d'état et les réponses aux écritures partent toujours en QoS 1.

**3\. Retain published values** — cochée par défaut : le broker garde la dernière valeur de chaque variable, et un nouvel abonné la reçoit aussitôt. Ne s'applique qu'au format **One topic per variable**.

**4\. Accept writes from the server** — autorise le broker à écrire des variables (voir plus bas).

## Choisir le format des messages

**Message format** propose deux formats exclusifs : le boîtier publie soit l'un, soit l'autre, jamais les deux.

| Format | Topic | Quand le choisir |
|---|---|---|
| **One topic per variable** (par défaut) | `<prefix>/<équipement>/<variable>` | Un abonné lit quelques variables, ou chaque variable alimente un traitement à part. |
| **Grouped (one message for all variables)** | `<prefix>/grouped` | Beaucoup de variables, ou un consommateur qui préfère un seul message par période. |

Changer de format ne nettoie pas le broker : les valeurs retenues de l'ancien format y restent. Effacez-les côté broker si un consommateur risque de les lire.

### Format par variable

Chaque valeur part sur son propre topic, à chaque changement :

```text
hai/usine-a/Four/Temp
```

```json
{"value": 21.5, "ts": "2026-11-19T10:00:00.123Z", "quality": "good", "unit": "°C"}
```

| Champ | Contenu |
|---|---|
| `value` | La valeur : `true`/`false`, nombre ou texte. |
| `ts` | Date d'acquisition de la valeur (pas d'envoi), en UTC, à la milliseconde. |
| `quality` | Toujours `good` : seules les valeurs valides sont publiées. |
| `unit` | Unité de la variable, si elle en a une. |
| `replay` | Présent et à `true` seulement sur une valeur renvoyée après une coupure. |

À la connexion, la valeur actuelle de chaque variable part une fois. Ensuite, une valeur identique à la précédente n'est pas renvoyée.

**Minimum interval per variable (ms, 0 = off)** limite le débit : une variable qui change plus vite n'est publiée qu'une fois par intervalle, et la dernière valeur part toujours à l'échéance. Les valeurs intermédiaires restent dans l'historique du boîtier.

### Format groupé

Toutes les **Grouped message period (s)** secondes (par défaut `1`), un seul message contient la dernière valeur de chaque variable :

```json
{"timestamp": "2026-11-19T10:00:01.000Z", "seq": 42, "part": 1, "parts": 1,
 "metrics": {
   "Four/Temp":     {"value": 21.5, "ts": "2026-11-19T10:00:00.123Z", "quality": "good", "unit": "°C"},
   "Four/Run":      {"value": true, "ts": "2026-11-19T09:58:12.000Z", "quality": "good"},
   "Pompe 1/Débit": {"value": 12,   "ts": "2026-11-19T10:00:00.500Z", "quality": "good"}}}
```

| Champ | Contenu |
|---|---|
| `timestamp` | Heure d'envoi du message. |
| `seq` | Numéro du message, augmenté de 1 à chaque période. Repart à 0 au redémarrage du connecteur. |
| `part`, `parts` | Numéro de la partie et nombre de parties (voir ci-dessous). |
| `metrics` | Une entrée par variable, sous la clé `équipement/variable`, avec les mêmes champs que le format par variable. |

Un message ne dépasse jamais **Maximum message size (bytes)**, par défaut `131072` (128 Kio). Au-delà, le boîtier le découpe en plusieurs parties de même `seq`, de préférence équipement par équipement. Pour reconstituer l'ensemble, fusionnez les `metrics` des messages qui ont le même `seq`. Ne dépassez pas la taille maximale acceptée par votre broker, ni 8 Mio.

Le format groupé n'utilise jamais **retain** : un nouvel abonné attend au plus une période.

## Suivre la présence du boîtier

Le topic `<prefix>/status` vaut `online` quand le boîtier est connecté. Si la connexion est coupée brutalement (perte de réseau, coupure de courant), le broker publie lui-même `offline` sur ce topic. Le message est retenu : un abonné connaît toujours l'état du boîtier.

## Écrire une variable depuis le broker

Pour qu'une écriture soit acceptée, il faut à la fois :

1. **Accept writes from the server** cochée ;
2. **Accept writes received through this connector** cochée, sous le tableau des variables ;
3. la colonne **Writable** cochée pour cette variable ;
4. le réglage **Control** activé dans les réglages de la variable.

Publiez alors la valeur sur le topic de la variable suivi de `/set`, sans **retain** :

```text
hai/usine-a/Pompe 1/Consigne/set
```

```json
42.5
```

La valeur peut être envoyée seule (`42.5`, `true`) ou sous la forme `{"value": 42.5}`. Le boîtier répond sur le même topic suivi de `/result` :

```json
{"ok": true, "value": 42.5}
```

En cas de refus, `ok` vaut `false` et `error` donne la raison :

| Code | Cause |
|---|---|
| `retained_ignored` | Le message de commande était retenu. Un message retenu n'est jamais exécuté. |
| `writes_disabled` | **Accept writes from the server** est décochée. |
| `bad_type` | Valeur illisible ou d'un type qui ne correspond pas à la variable. |
| `unknown_point` | Aucune variable ne porte ce nom. |
| `not_writable` | La variable n'est pas cochée **Writable**, ou son réglage **Control** est désactivé. |
| `rate_limited` | Une écriture a déjà été reçue pour cette variable il y a moins de 0,5 s. La commande n'est pas exécutée. |
| `out_of_range` | Valeur hors des bornes définies dans le réglage **Control** de la variable. |

:::danger
Le HAI-P200-4G n'est pas un équipement de sécurité des personnes ou des machines. N'utilisez jamais une écriture reçue par MQTT pour un arrêt d'urgence, un verrouillage ou toute autre fonction de sécurité.
:::

## Noms de topics

Les noms d'équipement et de variable sont repris tels quels dans les topics, accents, espaces et points compris. Les caractères réservés de MQTT sont codés :

| Caractère | Devient |
|---|---|
| `/` | `%2F` |
| `+` | `%2B` |
| `#` | `%23` |
| `%` | `%25` |

Exemple : la variable `Débit m3/h` de l'équipement `Pompe 1` est publiée sur `<prefix>/Pompe 1/Débit m3%2Fh`.

:::caution
Renommer un équipement ou une variable change son topic. Mettez à jour les abonnés concernés.
:::

## Dépannage

**Aucun message n'arrive.** Vérifiez que le connecteur indique **Connected**, que des variables sont cochées **Sent**, et que vous êtes abonné au bon préfixe (par exemple `hai/usine-a/#`).

**Rien sur les topics par variable.** Le format **Grouped** est sélectionné : les valeurs partent sur `<prefix>/grouped`.

**Une écriture ne fait rien.** Abonnez-vous à `<topic>/set/result` pour lire le code de refus.

**Des valeurs anciennes arrivent après une coupure.** C'est le rattrapage : elles portent `"replay": true`. Voir [Store & Forward](/integration/store-and-forward/).
