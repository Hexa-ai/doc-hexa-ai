---
title: "Paramètres des équipements"
description: "Paramètres de connexion et syntaxe d'adresse de chaque protocole du Data-Plug : Modbus TCP et RTU, Siemens S7, OPC UA, BACnet et NMEA 0183."
sidebar:
  order: 4
---

Chaque équipement du Data-Plug porte les réglages de connexion propres à son protocole, et chacune de ses variables une adresse dont la forme dépend aussi du protocole. Cette page sert de référence au moment de créer un équipement ou de saisir des adresses.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- L'équipement raccordé au boîtier, par le réseau ou par un port série.
- Les informations de l'équipement : adresse IP, port, identifiant, table d'adresses.

## Réglages communs à tous les équipements

La fenêtre **New device** et le panneau **Settings** d'un équipement commencent par les mêmes champs :

**1\. Name** — nom de l'équipement : lettres sans accent, chiffres et `_`, 80 caractères au maximum. Il préfixe le nom de toutes ses variables (`Chaufferie_PLC.Temp_Depart`).

**2\. Protocol** — choisi à la création, il ne se change plus ensuite.

**3\. Default interval** — période de lecture des variables, de 100 ms à 24 h (ex : `500ms`, `5s`, `1min`). Par défaut `5s`, et `1s` pour NMEA 0183. Une variable peut avoir sa propre période : réglage **Acquisition** de son panneau de détail.

**4\. Timeout (ms)** — délai d'attente d'une réponse, de 50 ms à 10 min. Par défaut 1000 ms.

**5\. Enabled** — décochez pour arrêter la lecture de l'équipement sans le supprimer.

La fenêtre de création se présente ainsi.

![Fenêtre New device de HAI-OS : champs Name et Protocol, paramètres de connexion Modbus TCP, Default interval et Timeout, bouton Create device](./devices-1.png)

Le panneau **Settings** affiche aussi les **Cadences in use** : les périodes de lecture utilisées par les variables de l'équipement, avec leur nombre.

## Saisir une adresse

Dans le panneau de détail d'une variable, section **Value source**, vous pouvez :

- **Type it directly** : saisir l'adresse sous sa forme courte (ex : `HR100`, `DB1.R4`) ;
- **…or build it** : la composer champ par champ dans l'**Address assistant**.

L'assistant explique en clair ce que l'adresse va lire, par exemple « Holding registers 100–101 (function 3), read as FLOAT32 with byte order ABCD ». Cliquez sur **Apply address** pour l'utiliser.

![Address assistant d'une variable Modbus : type de registre, adresse, type de donnée, ordre des octets et explication du résultat](./devices-2.png)

## Modbus TCP

**1\. Transport** — **TCP (Ethernet)**.

**2\. Host** — adresse IP de l'équipement (ex : `192.168.1.10`).

**3\. Port** — par défaut `502`.

**4\. Unit / slave ID** — de 0 à 255, par défaut `1`.

## Modbus RTU

**1\. Transport** — **RTU (serial)**.

**2\. Serial port** — la liste propose les ports série du boîtier qui ne sont pas déjà utilisés.

**3\. Baud rate** — de 1200 à 115200, par défaut `9600`. **Other…** permet de saisir une autre vitesse.

**4\. Data bits** — `8` ou `7`, par défaut `8`.

**5\. Parity** — **None**, **Even** ou **Odd**, par défaut **None**.

**6\. Stop bits** — `1` ou `2`, par défaut `1`.

**7\. RS-485 direction control (RS-485 ports only)** — à cocher seulement sur un port RS-485 qui le demande.

**8\. Pause between requests (ms)** — délai entre deux requêtes sur la ligne, par défaut `0`.

**9\. Unit / slave ID** — de 0 à 255, par défaut `1`.

Le brochage des ports série est décrit dans le [descriptif matériel](/hardware/product-guide/).

:::caution
Un port série ne peut servir qu'à un seul usage : soit un équipement Modbus RTU du Data-Plug, soit la page **Modbus Gateway**. Les réglages de liaison (vitesse, bits, parité) saisis ici ne concernent que le Data-Plug.
:::

### Adresses Modbus

Une adresse Modbus combine un type de registre et un numéro, compté à partir de 0 :

| Saisie | Type de registre | Accès |
|---|---|---|
| `HR100` | **Holding register (4x)** — 16 bits | lecture / écriture |
| `IR5` | **Input register (3x)** — 16 bits | lecture seule |
| `C3` | **Coil (0x)** — un bit | lecture / écriture |
| `DI7` | **Discrete input (1x)** — un bit | lecture seule |

La numérotation classique est aussi acceptée : `40101` désigne le holding register 100. Elle commence à 1, le protocole à 0 : l'assistant affiche la conversion.

Sur un registre, choisissez ensuite le **Data type** :

| Type | Taille |
|---|---|
| `INT16`, `UINT16` | 1 registre |
| `INT32`, `UINT32`, `FLOAT32` | 2 registres |
| `INT64`, `UINT64`, `FLOAT64` | 4 registres |
| `BOOL` | un bit d'un registre (bit 0 à 15) |

Pour les types sur plusieurs registres, le **Byte order** indique l'ordre des octets. Le plus courant est **ABCD — big-endian**. Si la valeur lue est incohérente, essayez **CDAB — words swapped**.

## Siemens S7

**1\. Host** — adresse IP de l'automate (ex : `192.168.1.20`).

**2\. Port** — par défaut `102`.

**3\. Rack** — par défaut `0`.

**4\. Slot** — par défaut `1`.

**5\. Connection type** — **PD**, **OP** ou **basic**, par défaut **PD**.

**6\. PDU size** — `0` (automatique) ou de 240 à 960, par défaut `480`.

### Adresses S7

| Saisie | Signification |
|---|---|
| `DB1.R4` | Bloc de données 1, réel 32 bits à l'octet 4. |
| `DB1.X2.1` | Bloc de données 1, octet 2, bit 1. |
| `DB2.S1.32` | Bloc de données 2, chaîne de 32 caractères à partir de l'octet 1. |
| `MW10` | Mot de mémoire à l'octet 10. |
| `I0.0` | Entrée 0.0. |
| `C5` | Compteur 5. |

Les zones disponibles : **DB — Data block**, **I — Inputs**, **Q — Outputs**, **M — Memory (flags)**, **T — Timer**, **C — Counter**. Les temporisations et compteurs sont lus comme une valeur 16 bits, en lecture seule.

Les types après le numéro de DB : **X** (bit), **B** (octet), **W** (mot), **I** (Int), **DW** (DWord), **DI** (DInt), **R** (Real), **LI** (LInt), **LR** (LReal), **S** (String), **C** (Char), **DT** (Date and time).

La forme `DB1.DBX2.1` est aussi acceptée. Pour `DBD`, `MD`, `ID` et `QD`, qui peuvent désigner un DWord, un DInt ou un Real, choisissez le type exact dans **Type**.

:::note
S7 ne permet pas de lister les variables de l'automate : **Browse** n'est pas disponible. Saisissez les adresses absolues, ou importez-les en CSV.
:::

## OPC UA

**1\. Endpoint URL** — adresse du serveur, sous la forme `opc.tcp://192.168.1.30:4840`.

**2\. Security policy** — **None**, **Basic256Sha256** ou **Aes128_Sha256_RsaOaep**, par défaut **None**.

**3\. Security mode** — **None**, **Sign** ou **SignAndEncrypt**, par défaut **None**.

**4\. Authentication** — **Anonymous**, **UserName** (avec le champ **User name**) ou **Certificate**.

**5\. Acquisition mode** — **poll** : le boîtier lit les valeurs à chaque période ; **subscribe** : le serveur envoie les changements, avec un **Publish interval (ms)** (par défaut 1000 ms).

**6\. Timestamp source** — horodatage retenu pour chaque valeur : **gather** (heure de lecture par le boîtier, par défaut), **server** (heure du serveur) ou **source** (heure fournie par la source de la donnée).

<!-- À VÉRIFIER : le configurateur n'affiche aucun champ mot de passe pour UserName, alors que le moteur en lit un. Anomalie à corriger avant publication -->

### Certificats OPC UA

Avec une politique de sécurité autre que **None** ou l'authentification **Certificate**, le boîtier a besoin d'un certificat client. Le panneau **Settings** de l'équipement contient la gestion des **Certificates (OPC-UA)** :

- **Generate on the box** crée une paire de clés sur le boîtier (RSA 2048, 10 ans). Téléchargez le certificat et remettez-le à l'administrateur du serveur. La clé privée ne quitte jamais le boîtier ;
- **Import…** ajoute un certificat existant (PEM, DER, CRT ou PFX/P12) et sa clé privée.

Le champ **Server certificate** règle la vérification du serveur :

- **Accept (fingerprint recorded)** : le boîtier se connecte à tout serveur et enregistre l'empreinte de son certificat ;
- **Strict: trusted certificates only** : le boîtier refuse tout serveur dont le certificat n'est pas approuvé. À privilégier en production.

![Gestion des certificats OPC UA dans les réglages d'un équipement : liste des certificats, boutons Generate on the box et Import, choix Server certificate](./devices-3.png)

### Trouver les serveurs OPC UA

**Scan / add** recherche aussi les serveurs OPC UA :

- renseignez le **Server or LDS URL** pour interroger un serveur ou un serveur de découverte ;
- ou cochez **Scan a subnet (open OPC-UA ports)** et indiquez le **Subnet** et les **Ports** à essayer.

Pour chaque serveur trouvé, le configurateur liste ses points d'accès et suggère le plus sûr. Cliquez sur **Use** pour retenir un point d'accès, puis sur **Add this device** ou **Add and browse its variables**.

### Adresses OPC UA

Une variable OPC UA est désignée par son NodeId :

| Saisie | Signification |
|---|---|
| `ns=2;s=Plant.Tank1.Level` | Espace de noms 2, identifiant texte. |
| `ns=3;i=1042` | Espace de noms 3, identifiant numérique. |

Les types d'identifiant : **Numeric (i=)**, **String (s=)**, **GUID (g=)**, **Opaque (b=)**. La partie `ns=` est facultative pour l'espace de noms 0.

Le plus simple est d'utiliser **Browse**, qui parcourt le serveur et pré-remplit le nom, le type et l'unité. Le droit d'écriture de chaque nœud est lu sur le serveur à la première connexion.

## BACnet (bêta)

### BACnet/IP

**1\. Transport** — **ip**.

**2\. Device address** — adresse IP de l'équipement (ex : `192.168.1.40`).

**3\. Port** — par défaut `47808`.

**4\. Device instance** — numéro d'instance de l'équipement, de 0 à 4194302.

**5\. Box IP (network interface)** — interface du boîtier utilisée pour joindre l'équipement. Le configurateur recommande l'interface qui est sur le même réseau que l'équipement. Tous les équipements BACnet/IP partagent le même port UDP.

### BACnet/SC

BACnet/SC passe par une liaison WebSocket sécurisée (TLS 1.3, certificats mutuels) vers un hub. Les équipements sont désignés par leur numéro d'instance, sans adresse IP.

**1\. Transport** — **sc**.

**2\. Device instance** — de 0 à 4194302.

**3\. Primary hub URL (wss://)** — adresse du hub (ex : `wss://192.168.1.10:47809`). Une adresse en `ws://` est refusée.

**4\. Secondary hub URL (optional)** — hub de secours.

**5\. Check the hub name against its certificate (SAN)** — coché par défaut.

**6\. Node VMAC (optional)** — six octets hexadécimaux (ex : `02:00:00:00:00:77`).

**7\. Heartbeat (s)**, **Connect timeout (s)**, **Max wait between reconnections (s)** — par défaut 30 s, 10 s et 30 s.

**8\. Certificats** — certificat client, clé privée et certificat du hub, envoyés et gérés depuis ce formulaire. La clé privée n'est jamais renvoyée par le boîtier.

L'état de la liaison (**Connected**, hub actif, reconnexions, dernière erreur) s'affiche dans le panneau **BACnet/SC link**.

### Trouver les équipements BACnet

**Scan / add** recherche les équipements BACnet du réseau (requête Who-Is, les équipements répondent par un I-Am) :

1. Cochez les **Interfaces to use**.
2. Renseignez au besoin les **Instances (from – to)**, des **Specific addresses (optional)** ou un **BBMD (foreign device)**.
3. Cliquez sur **Scan the network**.
4. Dans la liste des équipements trouvés, cliquez sur **Add this device**, ou sur **Add and browse its variables** pour enchaîner sur la lecture de ses variables.

**Add manually** crée l'équipement sans recherche.

Si aucun équipement ne répond, augmentez le **Wait time (s)** (jusqu'à 15 s pour les automates lents) et lisez le diagnostic affiché sous la liste.

:::caution
Ne cochez l'interface **4G / VPN** que si l'équipement se trouve réellement de ce côté : la recherche sortirait du réseau de l'installation.
:::

### Adresses BACnet

Une variable BACnet est désignée par un type d'objet suivi de son numéro d'instance : `AI 12`, `AV 4`, `analog-value 4`.

| Abréviation | Type d'objet | Écriture |
|---|---|---|
| `AI`, `BI`, `MSI` | Analog / Binary / Multi-state input | lecture seule |
| `AO`, `BO`, `MSO` | Analog / Binary / Multi-state output | possible |
| `AV`, `BV`, `MSV` | Analog / Binary / Multi-state value | possible |

## NMEA 0183 (bêta)

**1\. Transport** — **serial**, **udp** ou **tcp_client**.

**2\. Paramètres du transport** :
- **serial** : **Serial port** et **Baud rate** (par défaut `4800`) ;
- **udp** : **Port** d'écoute (par défaut `10110`) ;
- **tcp_client** : **Host** et **Port** (par défaut `10110`).

**3\. Talker filter** — ne garder que les trames d'un émetteur (ex : `GP`) ; vide = toutes.

### Adresses NMEA

Une variable NMEA est désignée par une trame et un champ : `GGA.altitude`.

| Trame | Champs |
|---|---|
| **GGA — GPS fix data** | `latitude`, `longitude`, `quality`, `satellites`, `hdop`, `altitude` |
| **RMC — recommended minimum** | `speed_kn`, `course`, `status` |
| **VTG — course and speed** | `course_true`, `speed_kmh` |
| **HDT — true heading** | `heading` |
| **DBT — depth below transducer** | `depth_m` |
| **MWV — wind speed and angle** | `wind_angle`, `wind_speed` |
| **MTW — water temperature** | `water_temp` |

## Variables mémoire

Les variables mémoire appartiennent à un équipement **Internal**. Elles vivent dans le boîtier et ne sont lues sur aucun équipement : la logique, les équations, Node-RED et le portail les lisent et les écrivent. Cochez **Retain** sur une variable pour conserver sa valeur après un redémarrage.

## Dépannage

**Le serveur OPC UA refuse la connexion.** Vérifiez que le certificat client du boîtier a été approuvé côté serveur. En mode **Strict: trusted certificates only**, vérifiez aussi que le certificat du serveur est approuvé sur le boîtier.

**Le port série n'apparaît pas dans la liste.** Il est déjà utilisé par un autre équipement ou par la page **Modbus Gateway**. Le message sous le champ indique les ports occupés et par qui.

**Une valeur Modbus est incohérente.** Vérifiez le type de registre (holding ou input), le décalage de 1 de la numérotation classique, puis l'ordre des octets.
