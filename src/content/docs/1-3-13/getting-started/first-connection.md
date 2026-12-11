---
title: "Première connexion"
description: Alimenter le HAI-P200-4G en 24 VDC, raccorder son port Ethernet et ouvrir son interface web pour la première fois.
sidebar:
  order: 1
banner:
  content: 'Cette page décrit HAI-OS 1.3.13 et les versions antérieures. Pour HAI-OS 1.3.14 et les suivantes, voir la <a href="/getting-started/first-connection/">version actuelle de cette page</a>.'
---

![Le HAI-P200-4G monté sur rail DIN, alimenté par un bloc WAGO Eco 2, relié en Ethernet à un ordinateur portable](../../getting-started/first-connection-1.webp)

Voici un tour d’horizon pour une première connexion au HAI-P200-4G. Alimentez votre contrôleur en 24 VDC, dans notre cas nous avons utilisé une alimentation Eco 2 de notre partenaire historique WAGO Contact (Référence: 2687-2142). Branchez votre PC sur le port Ethernet du bas et configurez le en adresse IP statique par exemple en 192.168.1.5.

![Schéma annoté des interfaces : connecteur d'alimentation 24 VDC, port Gigabit en DHCP par défaut, port 100 Mbit/s en 192.168.1.16 par défaut](../../getting-started/first-connection-2.png)

Les deux interfaces Ethernet du HAI-P200-4G sont réglées par défaut en DHCP pour le port du haut et en IP statique pour le port du bas (Adresse: 192.168.1.16).

Pour se connecter, saisissez l’adresse IP, 192.168.1.16 dans la barre d’adresse de votre navigateur et identifiez vous (utilisateur admin et mot de passe hai1@). La connexion étant en HTTPS lors du premier accès un message de sécurité (certificat) devrait apparaitre dans votre navigateur, confirmez pour vous connecter.

:::caution[Ce mot de passe ne survit pas à la première mise en service]
Juste après cette connexion, le boîtier ouvre un écran de configuration et **vous demande de définir votre propre mot de passe administrateur**. Tant que ce n'est pas fait, aucun réglage n'est accessible.

Le mot de passe d'usine ne sert donc qu'à ce premier accès : il ne sera jamais celui avec lequel vous administrerez le contrôleur. Prévoyez-en un avant de commencer, et conservez-le — voir [Sécurité](/system/security/) pour les règles qu'il doit respecter.
:::

<iframe class="hai-video" src="https://www.youtube-nocookie.com/embed/arMbBaHQpJU" title="P200 4G Première connexion" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
