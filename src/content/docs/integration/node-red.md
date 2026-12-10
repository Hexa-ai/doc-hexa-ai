---
title: "Node-RED"
description: "Lire l'historique du Data-Plug dans Node-RED avec le nœud DataPlug History : installation, connexion à la box, réglages et format de sortie."
sidebar:
  order: 6
---

Node-RED est disponible sur le HAI-P200-4G comme add-on. Le module Hexa-AI `@hexa-ai/node-red-contrib-hexa-ai-edge` y ajoute le nœud **DataPlug History**, qui lit l'historique du Data-Plug : valeurs brutes, dernière valeur, ou moyennes, minimums, maximums et différences de compteurs par minute, par heure ou par jour.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- L'add-on Node-RED installé et démarré (voir [Add-ons](/system/add-ons/)).
- Des variables historisées : leur réglage **History** n'est pas sur **Off** (voir [Historisation des données](/acquisition/history/)).

## Installer le module

1. Ouvrez Node-RED depuis la carte de l'add-on, dans **Add-ons**, ou à l'adresse `https://<adresse du boîtier>/nodered`.
2. Ouvrez le menu principal (les trois barres, en haut à droite).
3. Cliquez sur **Manage palette**.
4. Ouvrez l'onglet **Install**.
5. Recherchez `@hexa-ai/node-red-contrib-hexa-ai-edge`.
6. Cliquez sur **Install** à côté du résultat.

Le nœud jaune **DataPlug History** apparaît dans la palette de gauche, dans la catégorie **analysis**.

![Palette de Node-RED avec le nœud jaune DataPlug History dans la catégorie analysis](./node-red-1.png)

Le module est conservé quand vous changez de version de Node-RED. Il est effacé si vous désinstallez l'add-on en supprimant ses données.

:::caution
Utilisez la version 2.0.0 du module ou une version plus récente. Les versions 1.x lisent l'ancienne base de l'historique, qui n'est plus alimentée par le Data-Plug : elles ne renvoient que des données anciennes.
:::

## Connecter le nœud à l'historique

Le nœud lit l'historique par l'API locale du boîtier. Cette API n'accepte que les appels venus du boîtier lui-même et demande un jeton.

1. Récupérez le jeton de l'API d'historique du boîtier.
   <!-- À VÉRIFIER : aucun écran de HAI-OS ne permet aujourd'hui de régler ou d'afficher ce jeton (history_api.token) -->
2. Ouvrez le nœud **DataPlug History** par un double-clic.
3. **Source** : laissez **Auto (API de la box, sinon ancienne base SQLite)**.
4. **API URL** : laissez `http://127.0.0.1:7070`.
5. **API token** : collez le jeton.
6. **SQLite** : laissez `/database/data_storage.db`. Ce chemin ne sert qu'à lire l'ancienne base.
7. Cliquez sur **Done**, puis sur **Deploy**.

Sans jeton, le nœud lit l'ancienne base et affiche un avertissement dans le panneau de débogage : les données récentes n'y sont pas.

## Régler le nœud

**1\. Name** — nom affiché sur le schéma.

**2\. Channels** — noms des variables, séparés par des virgules. Le nom seul (`Temp1`) et le nom complet avec l'équipement (`Four.Temp1`) sont acceptés.

**3\. Time Range** — période lue : de **Last 15 minutes** à **Last 30 days**, ou **Use input message (msg.payload.from/to)** pour la recevoir du message d'entrée.

**4\. Aggregation** — calcul par intervalle : **Average**, **Minimum**, **Maximum** ou **Difference (Counters)**. Sans effet avec **Last Value Only** ou **None (Raw Data)**.

**5\. Interval** — **Per Minute**, **Per Hour**, **Per Day**, **Last Value Only** ou **None (Raw Data)**. Les intervalles sont découpés en heure UTC.

**6\. Category** — filtre par catégorie : **None**, **Measure**, **State**, **Counter** ou **Alarm**. Il s'ajoute à **Channels**.

Si ni **Channels** ni **Category** n'est renseigné, le nœud n'envoie rien et affiche « Aucun channel ou catégorie spécifié. ».

### Piloter le nœud par le message d'entrée

Le message d'entrée peut fournir :

| Champ | Contenu |
|---|---|
| `msg.payload.channels` | Liste de variables, ex : `["Temp1", "Pression2"]`. Elle s'ajoute à **Channels**. |
| `msg.payload.from` | Début de la période, en millisecondes depuis le 1er janvier 1970. |
| `msg.payload.to` | Fin de la période, en millisecondes. |

Quand `from` et `to` sont tous deux fournis, ils remplacent **Time Range**. Avec **Use input message** sans ces deux dates, le nœud lit la dernière heure.

## Lire la sortie

Le nœud envoie un objet avec une entrée par variable :

```json
{
  "Four.Temp1": {
    "min": 15.2, "max": 24.8, "avg": 19.5,
    "unit": "°C", "description": "Température de la cuve", "category": "measure",
    "start_time": "2026-04-27 08:00:00 UTC", "end_time": "2026-04-28 08:00:00 UTC",
    "records": [
      { "ts": 1745740800000, "value": 15.2 },
      { "ts": 1745744400000, "value": 16.1 }
    ]
  }
}
```

| Champ | Contenu |
|---|---|
| `min`, `max`, `avg` | Minimum, maximum et moyenne des valeurs de `records`. |
| `unit`, `description`, `category` | Repris des réglages de la variable dans le Data-Plug. |
| `start_time`, `end_time` | Dates de la première et de la dernière valeur, en UTC. |
| `records` | Les valeurs, une par intervalle, avec leur date (`ts`, en millisecondes). |

Si aucune donnée n'est trouvée, `msg.payload` vaut `{}`.

![Flux Node-RED : un nœud inject, le nœud DataPlug History et un nœud debug qui affiche la sortie](./node-red-2.png)

## Échanger des valeurs en direct

Le nœud **DataPlug History** lit l'historique. Pour les valeurs en direct :

- **Lire** : abonnez un nœud **mqtt in** au broker local du boîtier (voir [API MQTT](/integration/mqtt-api/)).
- **Écrire** : connectez Node-RED au serveur OPC UA ou Modbus TCP du boîtier (voir [Serveurs Modbus TCP et OPC UA](/acquisition/servers/)). Le Data-Plug ne reçoit pas d'écriture par MQTT.

## Ports réservés

Node-RED ne tourne pas avec les droits administrateur. Un flux ne peut donc pas ouvrir un port inférieur à 1024 en écoute : un serveur Modbus TCP créé dans Node-RED doit écouter sur un autre port, par exemple `1502`, au lieu de `502`. Interroger un équipement sur son port `502` reste possible. Les nœuds **exec** ne s'exécutent pas non plus en administrateur.

## Dépannage

**Avertissement « Aucun jeton d'API configuré ».** Le nœud lit l'ancienne base : renseignez **API token**.

**Erreur « API historique : … (vérifiez le jeton du nœud et history_api.token de la box) ».** Le jeton saisi est refusé : vérifiez-le.

**La sortie vaut `{}`.** Aucune donnée n'a été trouvée : vérifiez le nom des variables dans **Channels**, leur réglage **History**, et la période.
