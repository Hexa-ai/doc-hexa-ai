---
title: "Sortie Sparkplug B"
description: "Publier les variables du HAI-P200-4G en Sparkplug B 3.0 vers un broker MQTT, pour Ignition et les plateformes compatibles : réglages, rattrapage et écritures."
sidebar:
  order: 3
---

Le connecteur Sparkplug B publie les variables du Data-Plug selon la norme Sparkplug B 3.0, utilisée notamment par Ignition. Le boîtier se présente comme un nœud (**Edge Node**) : chaque équipement du Data-Plug devient un **device** Sparkplug, et chaque variable une **métrique**. Les réglages communs aux deux connecteurs (activation, choix des variables, TLS) sont décrits dans [Store & Forward](/integration/store-and-forward/).

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Un broker MQTT joignable depuis le boîtier et depuis votre plateforme Sparkplug B.
- Le connecteur Sparkplug B activé (voir [Store & Forward](/integration/store-and-forward/)).

## Ce que publie le boîtier

Les messages suivent la norme Sparkplug B 3.0 (MQTT 3.1.1, espace de noms `spBv1.0`) :

| Élément Sparkplug | Dans le boîtier |
|---|---|
| Group | **Group ID** (voir ci-dessous) |
| Edge Node | Le boîtier, nommé par **Edge Node ID** |
| Device | Un équipement du Data-Plug, sous son nom |
| Metric | Une variable, avec son type et son unité (propriété `engUnit`) |

Une variable dont le nom contient des points apparaît en dossiers : `Pompe1.Debit` devient `Pompe1/Debit`. Dans les noms de device, les caractères `+`, `#` et `/` sont remplacés par `_`.

À la connexion, le boîtier publie sa naissance (NBIRTH, puis un DBIRTH par équipement) avec la valeur actuelle de chaque variable. Ensuite, seules les valeurs qui changent partent (DDATA). Le boîtier publie une nouvelle naissance quand vous ajoutez ou modifiez des variables ou des équipements.

Quand un équipement ne répond plus depuis 3 secondes, le boîtier publie sa mort (DDEATH) ; à son retour, une nouvelle naissance (DBIRTH). Si le boîtier lui-même disparaît du broker, le broker publie sa mort (NDEATH).

## Rattrapage après coupure

Le boîtier continue d'enregistrer ses variables dans son historique pendant une coupure. Après une coupure du broker ou du réseau, ou au retour de l'hôte primaire si **Primary Host ID** est renseigné :

1. le boîtier renaît (NBIRTH, puis DBIRTH) avec les valeurs actuelles ;
2. le direct reprend aussitôt ;
3. en arrière-plan, le boîtier renvoie les valeurs enregistrées pendant la coupure, dans l'ordre chronologique : des messages DDATA où chaque métrique porte `is_historical = true` et sa date d'origine.

Seules les variables envoyées par Sparkplug B **et** historisées (réglage **History** différent de **Off**) sont rattrapées : la colonne **After an outage** les indique **buffered**. Le débit et la profondeur du rattrapage se règlent avec **Catch-up rate (samples/s, 0 = no limit)** et **Catch-up depth (days, 0 = no catch-up)**, comme pour MQTT JSON (voir [Store & Forward](/integration/store-and-forward/)). Le rattrapage est inactif si l'historique du boîtier est arrêté ou si la profondeur vaut `0`.

Le boîtier ne considère une valeur comme livrée qu'après l'accusé de réception du broker : une coupure pendant le rattrapage reprend au même point. Au premier démarrage du connecteur, rien d'antérieur n'est renvoyé.

<!-- À VÉRIFIER : rangement des valeurs is_historical côté Ignition — le rattrapage n'a été testé qu'avec un faux hôte, pas avec un vrai Ignition -->

## Régler l'identité du nœud

Dans **Servers > Sparkplug B**, sous la connexion au broker :

**1\. Group ID** — groupe Sparkplug du boîtier. Vide = `HAI`.

**2\. Edge Node ID** — nom du boîtier dans Sparkplug. Vide = le nom réseau (hostname) du boîtier. Donnez un nom différent à chaque boîtier d'un même groupe.

**3\. Primary Host ID** — facultatif. Si vous le renseignez, le boîtier attend que l'application hôte de ce nom (par exemple Ignition) annonce qu'elle est en ligne avant de publier, et il ferme sa session quand elle passe hors ligne. Pendant ce temps, il continue d'enregistrer : il rattrape les valeurs au retour de l'hôte.

Les caractères `+`, `#` et `/` ne sont pas acceptés dans ces champs. **Client ID** vide = `hai-sparkplug-<nom réseau du boîtier>`.

Quand le rattrapage est actif, les messages de données (DDATA) partent en QoS 1, pour que le boîtier sache ce que le broker a reçu ; sinon, en QoS 0. Les messages de naissance partent en QoS 0, les messages de mort du nœud en QoS 1.

## Configurer la plateforme réceptrice

Côté plateforme, il faut :

1. se connecter au même broker que le boîtier ;
2. s'abonner à l'espace de noms Sparkplug B, pour le **Group ID** du boîtier ou pour tous les groupes ;
3. si vous utilisez **Primary Host ID**, déclarer exactement le même identifiant d'hôte primaire.

Le boîtier apparaît alors sous `<Group ID>/<Edge Node ID>`, avec un dossier par équipement.

<!-- À VÉRIFIER : pas-à-pas Ignition MQTT Engine (libellés, menus) — l'interopérabilité n'a été testée qu'avec un faux hôte, jamais avec un vrai Ignition -->

Pour obtenir une nouvelle naissance à la demande, écrivez `true` sur la métrique `Node Control/Rebirth` du nœud.

## Écrire une variable depuis la plateforme

Une plateforme Sparkplug écrit une métrique en envoyant une commande DCMD. Le boîtier l'accepte seulement si :

1. la variable est cochée **Writable** dans le tableau des variables de l'onglet **Sparkplug B** ;
2. **Accept writes received through this connector** est cochée ;
3. le réglage **Control** de la variable est activé ;
4. l'équipement est en ligne.

Le boîtier contrôle aussi le type et les bornes de la valeur. Une commande refusée ne modifie rien et est inscrite au journal du boîtier.

:::danger
Le HAI-P200-4G n'est pas un équipement de sécurité des personnes ou des machines. N'utilisez jamais une écriture reçue par Sparkplug B pour un arrêt d'urgence, un verrouillage ou toute autre fonction de sécurité.
:::

## Limites

- Pas de métriques de type Template ou DataSet ; la seule propriété publiée est l'unité (`engUnit`).
- La commande `Node Control/Next Server` reconnecte le boîtier au même broker : il n'y a pas de broker de secours.
- MQTT 3.1.1 uniquement.

## Dépannage

**Le boîtier n'apparaît pas dans la plateforme.** Vérifiez que le connecteur indique **Connected**, que des variables sont cochées **Sent**, et que la plateforme est abonnée au bon **Group ID**.

**Le boîtier est connecté mais ne publie rien.** Si **Primary Host ID** est renseigné, le boîtier attend que cet hôte soit en ligne. Vérifiez que l'identifiant est identique des deux côtés, ou videz le champ.

**Des valeurs anciennes arrivent après une coupure.** C'est le rattrapage : elles sont marquées `is_historical` et portent leur date d'origine.

**Un équipement apparaît mort (DDEATH).** Le boîtier ne le lit plus : vérifiez sa liaison dans l'onglet **Variables** du configurateur.

**Une écriture est sans effet.** Vérifiez les quatre conditions ci-dessus, puis le journal du boîtier.
