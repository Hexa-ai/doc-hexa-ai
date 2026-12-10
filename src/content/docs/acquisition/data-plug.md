---
title: "Data-Plug"
description: "Comprendre le Data-Plug du HAI-P200-4G : lecture des équipements, calculs et logique, historique local et envoi des données vers vos systèmes."
sidebar:
  order: 1
---

Le Data-Plug est le moteur d'acquisition du HAI-P200-4G. Il lit les valeurs de vos automates et appareils de terrain, les met à l'échelle, exécute vos calculs et vos programmes, enregistre l'historique sur le boîtier et transmet les données à myHexa et à vos propres systèmes. Cette page présente son fonctionnement et son vocabulaire avant de passer à la configuration.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.

## Le parcours d'une donnée

Chaque valeur suit le même chemin dans le boîtier :

1. **Lecture** : le Data-Plug interroge vos équipements (automates, compteurs, centrales, GPS) selon le protocole de chacun.
2. **Traitement** : la valeur brute est mise à l'échelle, puis vos équations et vos programmes peuvent l'utiliser pour calculer de nouvelles variables ou piloter des sorties.
3. **Historique** : selon le réglage de chaque variable, la valeur est enregistrée sur le boîtier.
4. **Diffusion** : la valeur est envoyée vers myHexa, vers vos serveurs MQTT ou mise à disposition de vos superviseurs.

Le schéma suivant résume ce parcours.

<figure class="wide">

![Schéma du Data-Plug : équipements de terrain à gauche, moteur avec mise à l'échelle, calculs et logique au centre, historique local, puis sorties myHexa, MQTT JSON, Sparkplug B, serveurs Modbus TCP et OPC UA à droite](./data-plug-1.png)

</figure>

## Équipements et variables

Le Data-Plug s'organise en deux niveaux :

- Un **équipement** est un appareil lu par le boîtier : un automate, un compteur, une centrale BACnet. Il porte les réglages de connexion (adresse, port, cadence de lecture).
- Une **variable** est une valeur lue sur cet équipement, ou calculée par le boîtier. Chaque variable a un nom, une unité, une catégorie et un réglage d'historique.

Une variable est désignée par le nom de son équipement suivi de son propre nom, séparés par un point : `Chaudiere.Temp_Depart`. Deux équipements peuvent ainsi avoir une variable du même nom sans confusion.

Une variable peut aussi exister sans équipement de terrain : une **variable mémoire** (**New memory variable**) contient une valeur écrite par vos calculs, vos programmes ou un opérateur.

### Catégories de variables

La catégorie indique la nature de la valeur. Elle détermine son affichage et son traitement.

| Catégorie | Usage |
|---|---|
| **Measure** | Valeur analogique suivie dans le temps : température, débit, puissance. |
| **State** | Marche/arrêt ou mode de fonctionnement : en marche, ouvert, auto/manu. |
| **Alarm** | Déclenche une alerte dans myHexa quand elle devient active. Niveau info, warning ou error. |
| **Counter** | Totalisateur qui ne fait que croître : énergie, volume, heures de fonctionnement. |

## Protocoles d'entrée

Le Data-Plug lit les protocoles suivants :

| Protocole | Usage |
|---|---|
| Modbus TCP / RTU | Modbus sur Ethernet ou sur liaison série (ports RS232 et RS485 du boîtier). |
| Siemens S7 | Automates S7-300, S7-400, S7-1200 et S7-1500 en ISO-on-TCP. |
| OPC UA | Client OPC UA, en interrogation cyclique ou en abonnement. |
| BACnet | BACnet/IP sur le réseau local, ou BACnet/SC via un hub sécurisé (TLS). |
| NMEA 0183 | Flux GPS ou instruments marins : liaison série, UDP ou client TCP. |

<!-- À VÉRIFIER : BACnet et NMEA 0183 sont-ils encore en bêta pour le client ? -->

Le détail de chaque protocole est sur la page [Protocoles supportés](/acquisition/protocols/).

## Calculs et logique

Le Data-Plug ne se contente pas de lire des valeurs. Vous pouvez :

- créer des **variables calculées** à partir d'une équation (somme de débits, conversion, condition) ;
- écrire des **programmes** en Ladder ou en Structured Text (ST), exécutés cycliquement par le boîtier ;
- **piloter une variable écrivable** à partir d'une équation, par exemple une consigne envoyée à un automate ;
- **écrire** ou **forcer** une valeur à la main pour un essai ou une mise en service.

Ces fonctions sont décrites dans [Équations et logique](/acquisition/logic/).

## Historique local

Chaque variable possède un réglage **History** qui décide à la fois de ce que le boîtier enregistre et de ce qui part vers myHexa :

- **Off** : rien n'est enregistré ;
- **On change** : une valeur est enregistrée quand elle varie de plus d'un seuil, au plus une fois par période minimale ;
- **Periodic** : une valeur par période (dernière valeur, moyenne, minimum ou maximum) ;
- **On event** : une valeur à chaque front montant d'une condition (passage de faux à vrai).

L'historique est stocké sur le boîtier : il reste consultable dans le [Data-Explorer](/monitoring/data-explorer/) sans connexion Internet. Les valeurs détaillées sont conservées 30 jours par défaut.

Les valeurs en direct, les alarmes et la logique utilisent toujours la valeur lue, quel que soit le réglage d'historique.

Le réglage complet est décrit dans [Historisation des données](/acquisition/history/).

:::note
Le nombre de variables envoyées au portail myHexa est limité par le portail. Le compteur **Portal: n / max** du configurateur indique où vous en êtes ; au-delà, le boîtier refuse d'appliquer la configuration.
:::

## Sorties des données

Les valeurs du Data-Plug peuvent être transmises vers plusieurs destinations, en même temps :

| Destination | Principe | Page |
|---|---|---|
| myHexa | Valeurs en direct quand quelqu'un consulte le portail, historique des variables cochées **Send history to myHexa**. | [Portail myHexa](/portal/) |
| MQTT JSON | Publication en JSON lisible vers votre serveur MQTT. | [MQTT JSON](/integration/mqtt-json/) |
| Sparkplug B | Publication au format Sparkplug B, par exemple vers Ignition. | [Sparkplug B](/integration/sparkplug-b/) |
| Serveur Modbus TCP | Le boîtier expose ses variables comme des registres Modbus à vos superviseurs et automates. | [Serveurs Modbus TCP et OPC UA](/acquisition/servers/) |
| Serveur OPC UA | Le boîtier expose ses variables dans un espace d'adresses OPC UA. | [Serveurs Modbus TCP et OPC UA](/acquisition/servers/) |
| Broker MQTT interne | Les valeurs sont publiées sur le broker local du boîtier pour Node-RED et vos applications. | [API MQTT](/integration/mqtt-api/) |

Pour les sorties MQTT JSON et Sparkplug B, une variable dont le réglage **History** n'est pas **Off** est rattrapée après une coupure de connexion : les valeurs manquées sont renvoyées dans l'ordre. Une variable en **Off** n'est envoyée qu'en direct.

## Ouvrir le Data-Plug

1. Dans le menu de gauche, ouvrez **Data & Monitoring > Data-Plug**.
2. La page **Data-Plug configurator** s'affiche avec deux onglets :
   - **Variables** : vos équipements et leurs variables, sous forme de tableau ;
   - **Logic** : vos programmes Ladder et Structured Text.
3. Le bouton **Engine**, en haut à droite, indique l'état du moteur d'acquisition : pastille verte quand il fonctionne, rouge sinon.

La page du configurateur se présente ainsi.

<figure class="wide">

![Page Data-Plug configurator de HAI-OS : onglets Variables et Logic, bouton Engine, liste des équipements à gauche et tableau des variables](./data-plug-2.png)

</figure>

La prise en main du tableau est décrite dans [Configurer l'acquisition](/acquisition/configuration/).

:::caution
Si la page affiche **The Telegraf engine is active: use the classic configurator.**, votre boîtier fonctionne encore avec l'ancien moteur d'acquisition. Le lien **Open the classic configurator** ouvre l'ancienne configuration. <!-- À VÉRIFIER : conduite à tenir pour le client dans ce cas (contacter le support ? bascule depuis le bouton Engine ?) -->
:::
