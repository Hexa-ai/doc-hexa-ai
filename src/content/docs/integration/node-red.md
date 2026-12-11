---
title: "Node-RED"
description: "Relier les flux Node-RED du HAI-P200-4G au Data-Plug : valeurs en direct par MQTT, historique par l'API HTTP v1 et écriture par les serveurs du boîtier."
sidebar:
  order: 6
---

Node-RED est disponible sur le HAI-P200-4G comme add-on. Vos flux y échangent des données avec le Data-Plug par trois chemins : le broker MQTT local pour les valeurs en direct, l'API HTTP v1 pour l'historique, et les serveurs Modbus TCP ou OPC UA du boîtier pour écrire une variable.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- L'add-on Node-RED installé et démarré (voir [Add-ons](/system/add-ons/)).

Ouvrez Node-RED depuis la carte de l'add-on, dans **Add-ons**, ou à l'adresse `https://<adresse du boîtier>/nodered`.

## Choisir le bon chemin

| Besoin | Chemin | Détail |
|---|---|---|
| Lire les valeurs en direct | Broker MQTT local, topics `hai/<boîtier>/dev/…` | [API MQTT](/integration/mqtt-api/) |
| Lire l'historique | API HTTP v1, route `/api/v1/history`, avec une clé d'API | Ci-dessous |
| Écrire une variable | Serveur OPC UA ou Modbus TCP du boîtier | [Serveurs Modbus TCP et OPC UA](/acquisition/servers/) |

Le Data-Plug ne reçoit pas d'écriture par le broker MQTT : pour écrire, passez par les serveurs du boîtier.

:::caution
Le module `@hexa-ai/node-red-contrib-hexa-ai-edge` et son nœud **DataPlug History** ne sont plus maintenus. Ce nœud lit l'ancienne base de l'historique, qui n'est plus alimentée par le Data-Plug : il ne renvoie que des données anciennes. Remplacez-le par une requête à l'API HTTP v1, décrite ci-dessous.
:::

## Lire l'historique avec l'API HTTP v1

L'API HTTP v1 du boîtier donne accès en lecture aux variables, aux valeurs courantes, à l'historique, aux alarmes et aux lots. Chaque requête doit porter une clé d'API.

### Créer une clé d'API

1. Ouvrez **Security > Audit & Logs**, section **API keys**.
2. Renseignez **Name (e.g. Ignition workshop)**, par exemple `Node-RED`.
3. Choisissez le **Right** **Read**. **Read + lot attachments** n'est utile que pour déposer des pièces jointes sur des lots.
4. Renseignez **Expires on (optional)** si la clé doit expirer.
5. Cliquez sur **Create key**, puis sur **Copy**.
6. Cliquez sur **I have copied the key**.

La clé n'est affichée qu'une fois : le boîtier n'en garde qu'une empreinte. Une clé perdue se remplace par une nouvelle. **Revoke** coupe immédiatement une clé ; la liste **Recent accesses** montre les derniers appels reçus.

### Interroger l'historique

Envoyez une requête GET avec l'en-tête `Authorization: Bearer <clé>`. Depuis Node-RED, qui tourne sur le boîtier, l'adresse est `https://127.0.0.1` :

```text
GET https://127.0.0.1/api/v1/history?vars=Four.Temp1,Four.Pression&from=2026-12-01T00:00:00&to=2026-12-02T00:00:00&step=15m&agg=avg
Authorization: Bearer <clé>
```

| Paramètre | Contenu |
|---|---|
| `vars` | Noms des variables, séparés par des virgules. 50 au plus. Obligatoire. |
| `from`, `to` | Début et fin, en ISO 8601 ou en millisecondes depuis le 1er janvier 1970. Une date sans décalage horaire est lue à l'heure locale du boîtier. Par défaut : les dernières 24 heures. |
| `step` | Pas de calcul : `auto` (par défaut), `raw`, `1s`, `1m`, `5m`, `1h`, `1d`, `1w` ou `1M`. `raw` est limité à 2 heures ; un pas trop fin est élargi. |
| `agg` | Calcul par pas pour les mesures : `avg` (par défaut), `min`, `max` ou `last`. Les compteurs donnent toujours l'augmentation par pas. |
| `max_points` | Nombre maximal de points par variable, de 10 à 20 000, par défaut 4 000. |

Dans Node-RED, envoyez cette requête avec un nœud **http request**. Le certificat HTTPS du boîtier est auto-signé : la connexion doit l'accepter.

<!-- À VÉRIFIER : réglages exacts du nœud http request de Node-RED (en-tête, configuration TLS sans vérification du certificat) — non testés sur le boîtier -->

### Lire la réponse

La réponse est un objet JSON :

```json
{
  "ok": true,
  "tz": "Europe/Paris",
  "step": "15m",
  "series": [
    {
      "name": "Four.Temp1",
      "unit": "°C",
      "category": "measure",
      "count": 96,
      "downsampled": false,
      "points": [[1764543600000, 182.4], [1764544500000, 183.1]]
    }
  ],
  "unknown": [],
  "skipped": []
}
```

| Champ | Contenu |
|---|---|
| `step` | Le pas réellement utilisé, qui peut être plus large que celui demandé. |
| `series` | Une entrée par variable : unité, catégorie, nombre de points et `points`, des couples `[date en millisecondes, valeur]`. |
| `downsampled` | `true` si la série a été réduite pour respecter `max_points`. |
| `unknown` | Les noms de variables inconnus. |
| `skipped` | Les variables texte ou date, qui ne sont pas renvoyées par cette route. |

Les états et les alarmes sont renvoyés comme des points de changement.

La documentation complète de l'API, avec toutes ses routes, s'ouvre sur le boîtier à l'adresse `https://<adresse du boîtier>/api/v1/docs`, ou par le lien **API documentation (OpenAPI)** de la section **API keys**. La liste des noms de variables s'obtient avec la route `/api/v1/variables`.

## Ports réservés

Node-RED ne tourne pas avec les droits administrateur. Un flux ne peut donc pas ouvrir un port inférieur à 1024 en écoute : un serveur Modbus TCP créé dans Node-RED doit écouter sur un autre port, par exemple `1502`, au lieu de `502`. Interroger un équipement sur son port `502` reste possible. Les nœuds **exec** ne s'exécutent pas non plus en administrateur.

## Dépannage

**Erreur 401.** La clé est absente, inconnue, révoquée ou expirée (`missing_key`, `invalid_key`, `revoked_key`, `expired_key`). Vérifiez l'en-tête `Authorization: Bearer <clé>`, ou créez une nouvelle clé.

**Erreur 429.** Une clé est limitée à 120 requêtes par minute. Espacez les requêtes du flux.

**Erreur 400 `too_many_vars`.** La requête demande plus de 50 variables : découpez-la.

**Une variable manque dans `series`.** Son nom figure dans `unknown` : vérifiez-le avec la route `/api/v1/variables`. S'il figure dans `skipped`, c'est une variable texte ou date. Vérifiez aussi que son réglage **History** n'est pas sur **Off** (voir [Historisation des données](/acquisition/history/)).

**Un flux abonné à `data/all/#` ne reçoit plus rien.** Ces topics ne sont plus publiés : voir [API MQTT](/integration/mqtt-api/).
