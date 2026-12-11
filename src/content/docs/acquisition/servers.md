---
title: "Serveurs Modbus TCP et OPC UA"
description: "Exposer les variables du Data-Plug à un superviseur ou un automate : serveur Modbus TCP, table d'échange, serveur OPC UA, comptes et écritures."
sidebar:
  order: 8
---

Le HAI-P200-4G peut mettre les variables du Data-Plug à disposition de vos superviseurs et automates, comme le ferait un automate : en serveur Modbus TCP, en serveur OPC UA, ou les deux. Les clients lisent les dernières valeurs connues du boîtier, sans interroger à nouveau vos équipements.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Des variables configurées dans le Data-Plug (voir [Configurer l'acquisition](/acquisition/configuration/)).
- Le superviseur ou l'automate client sur le même réseau local que le boîtier, ou relié par [Tailscale](/network/tailscale-vpn/).

## Ouvrir les réglages des serveurs

Dans **Data & Monitoring > Data-Plug**, cliquez sur **Servers** (ou **More > Servers** sur un écran étroit). La fenêtre comporte cinq onglets :

| Onglet | Contenu |
|---|---|
| **Modbus TCP** | Serveur Modbus TCP et choix des variables exposées. |
| **OPC-UA** | Serveur OPC UA, sécurité, comptes et choix des variables exposées. |
| **MQTT JSON** | Sortie vers un serveur MQTT (voir [MQTT JSON](/integration/mqtt-json/)). |
| **Sparkplug B** | Sortie Sparkplug B (voir [Sparkplug B](/integration/sparkplug-b/)). |
| **Status** | État des serveurs : écoute, clients connectés, requêtes, erreurs. |

Les réglages de cette fenêtre s'enregistrent avec son propre bouton **Save** : le message **Saved and applied.** confirme qu'ils sont appliqués.

![Fenêtre Servers du Data-Plug, onglet Modbus TCP : activation du serveur, port, Unit ID, adresse d'écoute et liste des variables exposées](./servers-1.png)

:::danger
Les écritures reçues en Modbus ou en OPC UA ne sont pas une fonction de sécurité. N'utilisez jamais une écriture reçue par ces serveurs pour une action de sécurité.
:::

## Choisir l'adresse d'écoute

Les deux serveurs ont un champ **Listen address (IP)** :

- **vide** (réglage par défaut) : le serveur n'écoute que sur les interfaces du réseau local, jamais sur la 4G ;
- **une adresse IP** du boîtier (ex : `192.168.1.10`) : le serveur n'écoute que sur cette adresse. Plusieurs adresses se séparent par des virgules ;
- **`0.0.0.0`** : toutes les interfaces, 4G comprise. Un avertissement s'affiche alors ; **Back to LAN only** revient au réglage par défaut.

Laissez le champ vide, sauf besoin précis.

:::caution
Sur toutes les interfaces, le serveur peut être joignable par la 4G, donc depuis Internet. Modbus TCP n'a aucune authentification : quiconque l'atteint peut lire les valeurs et, si les écritures sont autorisées, les modifier.
:::

## Ouvrir le port dans le pare-feu

Le pare-feu du boîtier bloque par défaut les ports des serveurs, y compris sur le réseau local. Pour qu'un client du réseau local atteigne le serveur, ajoutez une règle dans **Security > Firewall**, section **Add a Firewall Rule** (voir [Pare-feu](/system/security/#3-le-pare-feu-firewall)) :

**1\. Port** — `502` pour Modbus TCP, `4840` pour OPC UA (ou le port que vous avez choisi).

**2\. Protocol** — **tcp**.

**3\. Action** — **Allow**.

**4\. Direction** — **IN**.

**5\. Networks** — gardez le réseau local.

Les serveurs restent joignables sans règle par [Tailscale](/network/tailscale-vpn/).

<!-- À VÉRIFIER : blocage par défaut des ports 502 et 4840 établi par lecture du code (posture du pare-feu), pas essayé sur un boîtier -->

## Choisir les variables exposées

En bas des onglets **Modbus TCP** et **OPC-UA**, la liste **Exposed points** indique pour chaque variable si elle est exposée (**Exposed**) et si elle peut être écrite (**Writable**).

**Include new variables automatically** décide du comportement par défaut :

- **coché** : toutes les variables sont exposées, y compris celles ajoutées plus tard au Data-Plug, sauf celles que vous décochez ;
- **décoché** : seules les variables cochées sont exposées.

Le compteur **n of total exposed** indique combien de variables sont exposées. Utilisez **Search…** pour retrouver une variable.

## Autoriser les écritures

Les écritures sont désactivées par défaut. Pour qu'un client puisse écrire une variable, trois conditions sont nécessaires :

1. cochez **Allow writes (then tick each point below)** dans l'onglet du serveur ;
2. cochez la colonne **Writable** de la variable dans la liste **Exposed points** ;
3. la variable doit avoir le réglage **Control** activé dans son panneau de détail (voir [Configurer l'acquisition](/acquisition/configuration/)).

Une variable calculée reste en lecture seule.

## Serveur Modbus TCP

Dans l'onglet **Modbus TCP**, cochez **Enable the Modbus TCP server**, puis :

**1\. Port** — par défaut `502`.

**2\. Unit ID** — de 0 à 255, par défaut `1`.

**3\. Max clients** — de 1 à 64 connexions simultanées, par défaut `8`.

**4\. 32-bit word order** — **Big (high word first)**, par défaut, ou **Little (low word first)**. S'applique aux valeurs sur 2 ou 4 registres.

**5\. Base address** — décalage appliqué aux adresses de la table d'échange, par défaut `0`.

**6\. Allowed client IPs** — limite l'accès à certaines adresses : adresse exacte ou début d'adresse terminé par un point (ex : `192.168.1.`). Vide = tous les clients.

**7\. Quality / status register block** — ajoute un registre de qualité par variable exposée (voir plus bas).

### Comment les variables sont présentées

Chaque variable occupe une place dans la table des bits ou dans celle des registres, selon son type :

| Type de la variable | Place occupée | Lue en lecture seule comme | Lue en écriture comme |
|---|---|---|---|
| Booléen | 1 bit | discrete input (`1xxxx`) | coil (`0xxxx`) |
| Entier 16 bits | 1 registre | input register (`3xxxx`) | holding register (`4xxxx`) |
| Entier 32 bits, réel 32 bits | 2 registres | input register | holding register |
| Entier 64 bits, réel 64 bits | 4 registres | input register | holding register |
| Texte | 16 registres par défaut (2 caractères par registre) | input register | holding register |

Une variable mise à l'échelle est exposée en réel. Le serveur répond aux fonctions 01 et 02 sur la table des bits, 03 et 04 sur la table des registres : un client qui ne sait lire que les holding registers lit donc toutes les valeurs.

### Registres de qualité

Avec **Quality / status register block**, chaque variable exposée a un registre de qualité, à partir de l'adresse `20000` :

| Valeur | Signification |
|---|---|
| `0` | Valeur bonne. |
| `1` | Aucune valeur reçue. |
| `2` | Liaison perdue ou valeur périmée : le registre de la variable garde la dernière valeur connue. |
| `3` | Valeur forcée. |

## Table d'échange Modbus

Dans l'onglet **Modbus TCP**, cliquez sur **Modbus exchange table**. La table liste l'adresse de chaque variable exposée : **Equipment**, **Point**, **Address (0-based)**, **Notation**, **Words**, accès et **Word order**. C'est la table à transmettre à l'intégrateur du superviseur.

![Table d'échange Modbus : adresses des variables exposées, notation, nombre de mots, boutons CSV, Print, Import CSV et Reorganize](./servers-2.png)

**Les adresses sont stables** : ajouter ou retirer une variable ne déplace jamais les autres. Une variable retirée garde sa place réservée et la retrouve si elle revient.

Pour imposer une adresse, saisissez-la dans la colonne **Address** : elle est fixée (cadenas) et prioritaire, les autres variables sont placées autour. **release** la rend à nouveau automatique. Deux adresses fixées qui se chevauchent sont signalées, et l'enregistrement est refusé tant que le conflit n'est pas corrigé.

**← Back** ramène à l'onglet d'où vous venez. Les boutons de la table :

- **CSV** télécharge la table ; **Print** ouvre une version imprimable (autorisez les fenêtres pop-up) ;
- **Import CSV** recharge une table exportée : un aperçu liste les adresses modifiées, fixées, inchangées ou inconnues avant **Apply**. **Fix every address from the file** fige toutes les adresses du fichier, pour restaurer une table après une réorganisation ;
- **Reorganize** compacte toutes les adresses non fixées.

**Show all notations (one per function code)** affiche, pour chaque variable, sa notation pour chaque code fonction accepté.

**Reorganize** change les adresses des variables non fixées : tous les superviseurs et automates qui lisent le boîtier doivent alors être mis à jour.

## Serveur OPC UA

Dans l'onglet **OPC-UA**, cochez **Enable the OPC-UA server**, puis :

**1\. Port** — par défaut `4840`.

**2\. Endpoint name** — par défaut `HAI-P200-4G`.

**3\. Max sessions** — de 1 à 64, par défaut `8`.

**4\. Security policies** — politiques acceptées : **None**, **Basic128Rsa15**, **Basic256**, **Basic256Sha256** (par défaut), **Aes128_Sha256_RsaOaep**, **Aes256_Sha256_RsaPss**. **Basic128Rsa15** et **Basic256** sont marquées **obsolete** : ne les activez que pour d'anciens clients.

**5\. Message modes** — **None**, **Sign**, **SignAndEncrypt** (par défaut).

**6\. Identity tokens** — comment les clients s'identifient : **Anonymous**, **User / password** (par défaut), **Client certificate**.

**7\. Anonymous may write (off: read only)** — décoché par défaut : un client anonyme ne peut que lire.

**8\. Auto-accept unknown client certificates** — décoché par défaut.

Un message **Unsecured connection: only for an isolated network** s'affiche si vous autorisez une connexion sans sécurité.

### Comptes utilisateurs

Avec **User / password**, ajoutez les comptes autorisés avec **Add user** : **Name**, **Password** et case **may write** pour autoriser ce compte à écrire. Un mot de passe déjà enregistré n'est pas réaffiché (**password kept**).

### Certificat du serveur

Le bloc des certificats de l'onglet **OPC-UA** gère le certificat du serveur et les certificats clients approuvés. L'onglet **Status** indique dans combien de jours le certificat du serveur expire.

### Comment les variables sont présentées

Les variables apparaissent dans l'arborescence `Objects/HAI-P200-4G/<Équipement>/<Variable>`, avec des NodeId de la forme `ns=2;s=<Équipement>/<Variable>`. La description de chaque nœud reprend la description de la variable suivie de son unité entre crochets (ex : `[°C]`).

Le StatusCode de chaque valeur reflète sa qualité : **Good**, **UncertainLastUsableValue** si la liaison est perdue ou la valeur périmée, **BadWaitingForInitialData** si aucune valeur n'a encore été reçue.

## Suivre l'état des serveurs

L'onglet **Status** affiche pour chaque serveur : **Listening** (adresses d'écoute), **Clients** ou **Sessions**, **Requests**, **Errors**, **Writes**, **Last client** et, pour OPC UA, **Auth failures** et **Nodes**.

Les mêmes informations existent sous forme de variables dans l'équipement **System** du configurateur : `ModbusServer.Running`, `ModbusServer.Clients`, `OpcUaServer.Sessions`… Vous pouvez les historiser ou en faire des alarmes.

## Dépannage

**Le client n'arrive pas à se connecter.** Vérifiez dans **Status** que le serveur écoute (**Listening**) sur l'adresse attendue, puis que le port est ouvert dans **Security > Firewall**. Pour Modbus TCP, vérifiez aussi **Allowed client IPs**.

**Une écriture est refusée.** Vérifiez les trois conditions : **Allow writes**, la colonne **Writable** et le réglage **Control** de la variable. En OPC UA, vérifiez aussi que le compte a la case **may write**.

**Les adresses lues ne correspondent plus.** Une réorganisation a peut-être eu lieu : exportez la table d'échange et comparez-la à celle du superviseur.
