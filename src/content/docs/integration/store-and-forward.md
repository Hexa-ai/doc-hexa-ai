---
title: "Store & Forward"
description: "Envoyer les données du HAI-P200-4G vers un broker MQTT sans en perdre : choix du connecteur, variables envoyées, rattrapage après coupure et TLS."
sidebar:
  order: 1
---

Le HAI-P200-4G enregistre ses données sur place (Store), puis les transmet vers votre broker MQTT (Forward). Si la liaison est coupée, par exemple une perte de réseau 4G, les valeurs restent dans l'historique du boîtier et repartent au retour de la connexion. Cette page explique ce mécanisme et les réglages communs aux deux connecteurs de sortie, MQTT JSON et Sparkplug B.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Un broker MQTT joignable depuis le boîtier, avec son adresse, son port et ses identifiants.
- Des variables configurées dans le Data-Plug (voir [Configurer l'acquisition](/acquisition/configuration/)).

## Comprendre le principe

**Store.** Le stockage local est l'historique du Data-Plug : chaque variable dont le réglage **History** n'est pas **Off** est enregistrée sur le boîtier. Voir [Historisation des données](/acquisition/history/).

**Forward.** Un connecteur de sortie publie les variables choisies vers un broker MQTT. Tant que le broker répond, les valeurs partent en direct. Après une coupure, le connecteur relit l'historique du boîtier et renvoie les valeurs manquées, dans l'ordre.

L'envoi vers le portail myHexa suit son propre chemin, réglé par la case **Send history to myHexa** de chaque variable. Il ne dépend pas du connecteur de sortie.

## Choisir le connecteur de sortie

| Connecteur | Pour quoi | Rattrapage après coupure |
|---|---|---|
| [MQTT JSON](/integration/mqtt-json/) | Un message JSON lisible par variable, ou un message groupé : Node-RED, base de données, application maison | Oui, valeurs marquées `"replay": true` |
| [Sparkplug B](/integration/sparkplug-b/) | La norme Sparkplug B 3.0 : Ignition et les plateformes compatibles | Oui, métriques marquées `is_historical` |

Un seul connecteur fonctionne à la fois. Activer l'un désactive l'autre à l'enregistrement.

## Activer un connecteur

1. Dans la ligne de boutons du configurateur, cliquez sur **Servers**.
2. Ouvrez l'onglet **MQTT JSON** ou **Sparkplug B**.
3. Cochez **Enable the MQTT JSON server** (ou **Enable the Sparkplug B server**).
4. Renseignez la connexion au broker (voir ci-dessous).
5. Choisissez les variables à envoyer.
6. Cliquez sur **Save** dans la fenêtre.

![Onglet MQTT JSON de la fenêtre Servers : connexion au broker avec Host, Port, identifiants, Use TLS, préfixe de topic et QoS, puis tableau des variables envoyées avec la colonne After an outage](./store-and-forward-1.png)

### Connexion au broker

**1\. Host** — nom ou adresse IP du broker.

**2\. Port** — `1883` en clair, `8883` avec TLS. Tout autre port est conservé tel quel.

**3\. Client ID** — identifiant de connexion du boîtier. Vide = automatique. Deux boîtiers ne doivent pas utiliser le même.

**4\. Username** et **Password** — identifiants du broker, si celui-ci en demande. Laissez **Password** vide pour garder le mot de passe enregistré ; **Remove the saved password** le supprime.

**5\. Use TLS** — chiffre la connexion (voir [Sécuriser la connexion](#sécuriser-la-connexion-tls)). Cocher ou décocher la case fait passer le port de `1883` à `8883`, et inversement, seulement s'il vaut l'autre port standard.

L'état de la connexion s'affiche en haut du bloc : **Connected**, **Not connected**, **Enabled, not started yet** ou **Disabled**, avec le nombre de valeurs envoyées (**Samples sent: n**).

### Variables envoyées

Le tableau sous la connexion liste toutes les variables du Data-Plug :

| Colonne | Rôle |
|---|---|
| **Sent** | Cochée : la variable est envoyée par ce connecteur. |
| **Point** | Nom et description de la variable. |
| **After an outage** | **buffered** : la variable est historisée, elle sera rattrapée après une coupure. **live only** : son réglage **History** est sur **Off**, elle part en direct seulement. |
| **Writable** | Cochée : le broker peut écrire cette variable (voir [MQTT JSON](/integration/mqtt-json/)). |

Cochez **Include new variables automatically** pour envoyer aussi les variables ajoutées plus tard au Data-Plug, sauf celles que vous décochez. Sans cette case, seules les variables cochées partent. Si aucune n'est cochée, le connecteur n'envoie rien.

Pour qu'une variable soit rattrapée après une coupure, son réglage **History** doit être actif : le connecteur n'enregistre rien de lui-même.

## Rattraper les données après une coupure

Les deux connecteurs rattrapent les données. À la reconnexion :

1. les valeurs actuelles de toutes les variables partent d'abord ;
2. puis le boîtier renvoie en arrière-plan les valeurs enregistrées pendant la coupure, dans l'ordre chronologique, sans retarder le direct.

En MQTT JSON, les valeurs rejouées portent le marqueur `"replay": true` et ne remplacent jamais la valeur retenue (**retain**) sur le broker. En Sparkplug B, elles partent dans des messages DDATA où chaque métrique porte `is_historical = true` et sa date d'origine (voir [Sparkplug B](/integration/sparkplug-b/)).

Le boîtier ne considère une valeur comme livrée qu'après l'accusé de réception du broker : une coupure de courant pendant le rattrapage reprend au même point. En MQTT JSON, au pire, un lot de valeurs est envoyé deux fois.

Deux réglages, sous le tableau des variables :

**1\. Catch-up rate (samples/s, 0 = no limit)** — débit du rattrapage, par défaut `200` valeurs par seconde, pour ménager une liaison 4G.

**2\. Catch-up depth (days, 0 = no catch-up)** — ancienneté maximale rattrapée, par défaut `7` jours. Les données plus anciennes sont ignorées. `0` désactive le rattrapage.

Sous ces réglages, une ligne indique l'état du rattrapage du connecteur actif : **Catch-up in progress: n sample(s) replayed since start** pendant le rattrapage, **Catch-up up to date: n sample(s) replayed since start** une fois terminé, ou **Catch-up inactive (historian stopped or depth 0): live only** si le rattrapage est désactivé.

En direct, une variable part à chaque changement de valeur.

:::note
Au premier branchement d'un broker, rien d'antérieur n'est envoyé : le suivi commence à ce moment-là. Le boîtier n'envoie pas des semaines d'historique à un nouveau broker.
:::

## Sécuriser la connexion (TLS)

Cochez **Use TLS** pour chiffrer la connexion. Le boîtier exige au minimum TLS 1.2. Un TLS mal réglé ne se replie jamais sur une connexion en clair : le connecteur ne démarre pas et affiche l'erreur.

### Vérifier le certificat du broker

**Server certificate check** propose trois modes :

| Mode | Quand l'utiliser |
|---|---|
| **System trusted authorities (default)** | Broker avec un certificat public, émis par une autorité reconnue. |
| **Custom CA / server certificate** | Broker local (Mosquitto, EMQX, Ignition…) avec une autorité privée ou un certificat auto-signé. Seuls les certificats importés sont acceptés. |
| **Do not verify the server certificate (insecure, testing only)** | Essais seulement. N'importe qui peut se faire passer pour le broker. |

En mode personnalisé, remplissez la liste **Trusted CA / server certificates** de l'une de ces deux façons :

- **Import** : un fichier PEM contenant l'autorité (ou la chaîne) qui a signé le certificat du broker, ou le certificat auto-signé du broker ;
- **Trust this certificate** : laissez le boîtier se connecter une fois. Il affiche le certificat présenté par le broker, avec son empreinte. Vérifiez l'empreinte auprès de l'administrateur du broker, puis cliquez sur le bouton : le boîtier se reconnecte aussitôt.

**Verify host name**, coché par défaut, contrôle que le certificat a bien été émis pour le nom ou l'adresse saisi dans **Host**. Ne le décochez que pour une adresse IP avec un certificat auto-signé qui ne la contient pas.

### Certificat client (TLS mutuel)

Certains brokers exigent aussi un certificat du boîtier. Dans **Client certificate (mutual TLS)** :

- **Generate on the box** : la clé privée est créée sur le boîtier et n'en sort jamais. Téléchargez le certificat, ou la demande de signature (CSR), et faites-le approuver ou signer par l'administrateur du broker ;
- **Import certificate + key…** : importez un certificat et sa clé privée au format PEM, avec le mot de passe de la clé si elle est chiffrée.

:::caution
Si le certificat client sélectionné est supprimé, le connecteur ne démarre plus. Sélectionnez-en un autre, ou choisissez **None** si le broker ne l'exige pas.
:::

## Dépannage

Quand la connexion échoue, le message s'affiche dans le bloc de connexion.

| Message | Cause | Que faire |
|---|---|---|
| TLS : certificat du courtier non approuvé (autorité inconnue) | Certificat auto-signé, ou autorité inconnue du boîtier | **Trust this certificate** après vérification de l'empreinte, ou importez l'autorité en mode **Custom CA / server certificate**. |
| TLS : le certificat du courtier ne correspond pas à l'adresse (nom d'hôte) | Certificat émis pour un autre nom que celui saisi dans **Host** | Saisissez le nom du certificat dans **Host**, ou approuvez le certificat exact du broker. |
| TLS : certificat expiré | Certificat du broker échu, ou heure du boîtier fausse | Renouvelez le certificat sur le broker ; vérifiez l'heure du boîtier. |
| Broker refused the credentials (bad user name or password). | Identifiants refusés | Vérifiez **Username** et **Password**. |
| Broker refused the connection: not authorized (check user name, password, client certificate). | Droits refusés par le broker | Vérifiez les identifiants, le certificat client et les droits du compte sur le broker. |

Les autres erreurs (broker injoignable, port fermé, TLS coché sur un port en clair ou l'inverse) s'affichent avec le message technique de la connexion. Vérifiez alors l'adresse, le port, la case **Use TLS** et l'accès réseau du boîtier.

Tant que la connexion échoue, le boîtier refait le diagnostic au plus toutes les 30 secondes.

**Le rattrapage n'avance pas.** Le nombre de **Catch-up in progress** ne progresse plus : le broker ne répond pas, ou le débit de rattrapage est trop bas pour le volume à renvoyer. Augmentez **Catch-up rate**.

**« Catch-up inactive (historian stopped or depth 0): live only ».** L'historique du boîtier est arrêté, ou **Catch-up depth** vaut `0` : le connecteur n'envoie que le direct.

**Une variable n'est pas rattrapée après une coupure.** Sa colonne **After an outage** indique **live only** : activez son réglage **History**.
