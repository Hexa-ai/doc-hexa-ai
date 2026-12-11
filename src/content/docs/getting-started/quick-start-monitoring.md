---
title: "Démarrage rapide pour le monitoring"
description: "Connecter le HAI-P200-4G, lire une première valeur sur un automate avec le Data-Plug et la suivre en direct dans le Data-Explorer, en quelques minutes."
sidebar:
  order: 2
---

Ce guide vous fait connecter le HAI-P200-4G, lire une première valeur sur un automate et la suivre en direct, en quelques minutes. L'exemple lit le niveau d'un bassin sur un automate Modbus TCP.

## Étape 1 : première connexion

En sortie d'usine, le port **Ethernet 1** (`eth1`) a l'adresse fixe `192.168.1.16`, masque `255.255.255.0`.

1. Reliez votre PC au port **Ethernet 1** avec un câble réseau. Donnez à votre PC une adresse du même réseau, par exemple `192.168.1.5`.
2. Dans un navigateur, ouvrez `https://192.168.1.16`.
3. Connectez-vous avec les identifiants d'usine : **Username** `admin`, **Password** `hai1@`.
4. HAI-OS vous demande alors de choisir votre propre mot de passe administrateur.

Voici la page de connexion de HAI-OS.

![Page de connexion de HAI-OS, avec les champs Username et Password et le bouton Log in](../../../assets/hai-os-login.png)

Le détail de cette étape est dans [Première connexion](/getting-started/first-connection/).

## Étape 2 : connexion au réseau

Le boîtier a besoin d'Internet pour envoyer des e-mails, régler son heure et transmettre les données à myHexa. Dépliez le menu **Connection** à gauche :

- **Ethernet** : passez un port en DHCP ou donnez-lui une adresse fixe sur le réseau de l'usine ;
- **WiFi** : recherchez un réseau et connectez-vous ;
- **4G Modem** : avec une carte SIM, renseignez l'**APN** et le code **PIN** ;
- **VPN Tailscale** : rattachez le boîtier à votre réseau privé pour y accéder à distance.

Voir [Ethernet, Wi-Fi et 4G](/network/network-connections/) pour le détail.

## Étape 3 : lire votre première valeur

1. Ouvrez **Data & Monitoring > Data-Plug**, onglet **Variables**.
2. Cliquez sur **Add device**. Choisissez le **Protocol** **Modbus**, nommez l'équipement (ex : `Bassin_PLC`), puis renseignez :
   - **Transport** : **TCP (Ethernet)** ;
   - **Host** : l'adresse IP de l'automate, par exemple `192.168.1.50` ;
   - **Port** : `502` ;
   - **Unit / slave ID** : `1`, sauf indication contraire de l'automate.

   Cliquez sur **Create device**.
3. Cliquez sur **+ Variable**, choisissez **Acquisition point** et l'équipement `Bassin_PLC`, puis nommez la variable `NiveauBassin`.
4. Dans le panneau de détail de la variable :
   - **Value source** : saisissez l'adresse, par exemple `HR2` pour le registre de maintien 2, et le **Format** `FLOAT32` (il occupe les registres 2 et 3) ;
   - **Identity** : saisissez l'unité `m³` ;
   - **Category** : choisissez **Measure**.
5. Cliquez sur **Save**. **Save complete** confirme que le moteur applique la nouvelle configuration.
6. Cliquez sur **Go online** : la valeur lue s'affiche dans le tableau, avec la qualité **OK**.

Voici le Data-Plug avec la variable créée.

![Configurateur Data-Plug : équipement Modbus Bassin_PLC à gauche, variable NiveauBassin sélectionnée dans le tableau, et son panneau de détail à droite avec l'unité m³, l'adresse HR 2, le format et la catégorie Measure](./quick-start-monitoring-1.png)

Si l'équipement reste **Not connected**, vérifiez l'adresse IP, le port et le câblage. Les adresses de chaque protocole sont détaillées dans [Paramètres des équipements par protocole](/acquisition/devices/).

## Étape 4 : suivre la valeur dans le Data-Explorer

1. Ouvrez **Data & Monitoring > Data-Explorer**.
2. Cliquez sur **Live**.
3. Dans le panneau **Curves**, cliquez sur **Add a curve** et choisissez `NiveauBassin`.

La courbe se met à jour au fil de l'eau, sur une fenêtre de 10 minutes par défaut.

Voici le Data-Explorer en mode **Live**.

![Data-Explorer en mode Live : panneau Curves avec la variable NiveauBassin, et sa courbe sur une fenêtre glissante de 10 minutes](./quick-start-monitoring-2.png)

La variable est aussi enregistrée dans l'historique du boîtier : en mode **Historical**, vous retrouvez ses valeurs passées. Voir [Historisation des données](/acquisition/history/).

## Aller plus loin

Votre HAI-P200-4G est opérationnel. Ensuite, vous pouvez :

- créer des [alarmes](/monitoring/alarms/) sur vos variables et être prévenu par e-mail ou SMS ;
- recevoir des [rapports PDF](/alerts/pdf-reports/) journaliers ou hebdomadaires ;
- suivre vos [lots de production](/monitoring/batches/) ;
- envoyer vos données vers vos propres systèmes avec les [webhooks](/integration/webhooks/) ou [MQTT JSON](/integration/mqtt-json/).
