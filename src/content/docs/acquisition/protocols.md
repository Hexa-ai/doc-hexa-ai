---
title: "Protocoles supportés"
description: "Les protocoles industriels que le Data-Plug du HAI-P200-4G sait lire et écrire : Modbus, S7, OPC UA, BACnet, NMEA 0183, et les sorties disponibles."
sidebar:
  order: 2
---

Le Data-Plug lit vos équipements directement, sans passerelle intermédiaire, et tous les protocoles se configurent depuis la même page de HAI-OS. Cette page liste ce que chaque protocole permet. Les réglages de connexion et la syntaxe des adresses sont détaillés dans [Paramètres des équipements](/acquisition/devices/).

## Protocoles d'acquisition

| Protocole | Statut | Liaison | Lecture | Écriture |
|---|---|---|---|---|
| Modbus TCP | Production | Ethernet | Holding registers, input registers, coils, entrées discrètes | Holding registers et coils |
| Modbus RTU | Production | Ports série RS-232 / RS-485 | Comme Modbus TCP | Comme Modbus TCP |
| Siemens S7 | Production | Ethernet, S7comm sur ISO-on-TCP | Blocs de données, mémentos, entrées, sorties | Oui |
| OPC UA | Production | Ethernet, client OPC UA | Nœuds, avec parcours du serveur (**Browse**) et abonnements | Selon les droits du nœud sur le serveur |
| BACnet/IP et BACnet/SC | Bêta | Ethernet | Objets analogiques, binaires, multi-états, avec recherche des équipements | Oui |
| NMEA 0183 | Bêta | Port série, UDP ou client TCP | Trames GPS, cap, vitesse… | Non : NMEA 0183 ne s'écrit pas |

En plus des équipements de terrain, un équipement **Internal** porte des variables mémoire et des variables calculées, qui vivent dans le boîtier. Node-RED, la logique et le portail peuvent les écrire.

<!-- À VÉRIFIER : S7 — familles d'automates à citer (S7-300/400/1200/1500 sur l'ancienne page) ; le pilote n'a été testé que sur simulateur, pas sur un automate réel -->

Le brochage des ports série est décrit dans le [descriptif matériel](/hardware/product-guide/).

## Écrire sur un équipement

Par défaut, le Data-Plug ne fait que lire. Une variable n'est écrite que si elle est écrivable sur l'équipement et si son réglage **Control** est activé dans le configurateur. Les écritures peuvent alors venir d'un opérateur, de la logique, d'une équation, d'un planning, du portail myHexa ou de Node-RED. Voir [Équations et logique](/acquisition/logic/).

## Points d'attention par protocole

**Siemens S7.** Le boîtier n'utilise ni S7comm-plus ni TLS. Sur un S7-1200 ou un S7-1500, activez l'accès PUT/GET et désactivez l'accès optimisé des blocs de données à lire. Les variables se saisissent par leur adresse absolue (ex : `DB1.DBD0`) : la table des symboles de l'automate n'est pas lue.

**OPC UA.** Le boîtier se connecte en anonyme, avec un nom d'utilisateur ou avec un certificat. Il génère son propre certificat client et vous laisse accepter celui du serveur.

<!-- À VÉRIFIER : authentification UserName — le configurateur n'affiche pas de champ mot de passe (anomalie notée dans SUIVI.md) -->

**BACnet.** BACnet/IP fonctionne sur le réseau local, avec enregistrement possible auprès d'un BBMD pour joindre un autre sous-réseau. BACnet/SC passe par un hub sécurisé.

**Modbus RTU.** Un port série ne sert qu'à un seul usage : un équipement Modbus RTU du Data-Plug, ou la page **Modbus Gateway**.

## Vers vos systèmes

Les valeurs lues peuvent repartir vers :

- le portail myHexa ;
- un broker MQTT, au format JSON ou Sparkplug B ;
- un superviseur ou un automate, par les serveurs Modbus TCP et OPC UA du boîtier ([Serveurs Modbus TCP et OPC UA](/acquisition/servers/)) ;
- Node-RED, par le broker MQTT interne.

Le détail est dans [Data-Plug](/acquisition/data-plug/).

## Constructeurs raccordés

Le boîtier ne dépend d'aucun constructeur : tout équipement qui parle Modbus, S7, OPC UA, BACnet ou NMEA 0183 peut être raccordé. Parmi les marques déjà raccordées : Siemens, Schneider Electric, Wago, Beckhoff, Rockwell / Allen-Bradley, Omron, Mitsubishi, ABB, Phoenix Contact, Delta, Johnson Controls, Isma Controlli et les automates CODESYS.
