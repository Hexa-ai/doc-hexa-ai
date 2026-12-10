---
title: "Configurer l'acquisition"
description: "Prendre en main le configurateur du Data-Plug : ajouter équipements et variables, régler chaque variable, modifier en masse, importer un CSV et enregistrer."
sidebar:
  order: 3
---

Le configurateur du Data-Plug réunit sur une seule page tous les équipements lus par le HAI-P200-4G et leurs variables, sous forme de tableau. Cette page explique comment le parcourir, ajouter des équipements et des variables, régler chaque variable et enregistrer la configuration dans le boîtier.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Les informations de connexion de vos équipements (adresse IP, port, identifiant).

## L'organisation de la page

Ouvrez **Data & Monitoring > Data-Plug**. L'onglet **Variables** affiche le configurateur, découpé en trois zones :

- **à gauche, la liste des équipements** (**Devices**) : cliquez sur **All** pour voir toutes les variables, ou sur un équipement pour n'afficher que les siennes. Une pastille indique l'état de chaque équipement ;
- **au centre, le tableau des variables** : une ligne par variable ;
- **à droite, le panneau de détail** (**Details**) : tous les réglages de la variable sélectionnée.

Au-dessus de ces trois zones, la ligne de boutons sous le titre **Data-Plug configurator** regroupe la recherche, les actions d'ajout et l'enregistrement.

<figure class="wide">

![Configurateur du Data-Plug : titre Data-Plug configurator et onglets Variables et Logic en haut, ligne de boutons de Variables à Save en dessous, liste des équipements à gauche, tableau des variables au centre](./configuration-1.png)

</figure>

De gauche à droite :

| Bouton | Rôle |
|---|---|
| **Variables** / **Batches** | Basculer entre le tableau des variables et la configuration des lots (voir [Gestion des lots](/monitoring/batches/)). |
| **Search…** | Filtrer le tableau sur le nom, l'adresse ou l'unité. |
| **With logic** | N'afficher que les variables utilisées par la logique. |
| **Group : None** | Regrouper les lignes par équipement ou par groupe de variables. Visible seulement si la ligne a assez de place, sinon dans le menu **More**. |
| **Scan / add** | Ajouter un équipement, avec recherche sur le réseau pour BACnet et OPC UA. |
| **Browse** | Lire la liste des variables d'un équipement OPC UA ou BACnet. N'apparaît que lorsqu'un tel équipement est sélectionné dans la liste de gauche. |
| **+ Variable** | Créer une variable. |
| **Servers** | Régler les serveurs Modbus TCP et OPC UA du boîtier et les sorties MQTT JSON et Sparkplug B. |
| **Schedules** | Gérer les plannings. |
| **More** | **Templates**, **History settings**, **Functions**, **Import CSV**, **Export CSV**, ainsi que les boutons qui ne tiennent pas dans la ligne. |
| **Go online** | Afficher les valeurs en direct dans le tableau. |
| **Validate** | Faire vérifier la configuration par le moteur sans l'enregistrer. |
| **Admin** | Votre rôle : tout compte connecté à HAI-OS a l'accès complet à la configuration. |
| **Save** | Envoyer les modifications au boîtier. |

La ligne s'adapte à la largeur de la fenêtre : quand la place manque, certains boutons passent dans le menu **More**, comme le choix **Group** (voir plus bas).

## Ajouter un équipement

1. Cliquez sur **Add device** en haut de la liste des équipements, ou sur **Scan / add** pour rechercher les équipements BACnet et OPC UA présents sur le réseau.
2. Choisissez le **Protocol** et donnez un nom à l'équipement (ex : `Chaufferie_PLC`).
3. Renseignez les paramètres de connexion, puis cliquez sur **Create device**.
4. Ajoutez ses variables, puis cliquez sur **Save**.

Le nom d'un équipement accepte les lettres sans accent, les chiffres et `_`, sans espace ni tiret. La description, elle, accepte les accents.

Les paramètres de chaque protocole sont détaillés dans [Paramètres des équipements par protocole](/acquisition/devices/).

Pour modifier un équipement, sélectionnez-le dans la liste et cliquez sur **Settings**, ou double-cliquez sur son nom. Le clic droit sur un équipement propose **Edit** et **Duplicate**. Un équipement dupliqué est créé désactivé : vérifiez sa connexion avant de l'activer. Pour supprimer un équipement, utilisez l'icône **Delete device** de ses réglages.

:::caution
Avant de supprimer un équipement, le configurateur liste les équations, pilotages et programmes qui utilisent ses variables. Ces références seront cassées : cochez **I understand these references will break** seulement après les avoir corrigées ou acceptées.
:::

## Ajouter des variables

Il existe trois types de variables. Cliquez sur **+ Variable**, choisissez le **Variable type**, puis l'équipement :

| Type | Usage |
|---|---|
| **Acquisition point** | Valeur lue sur un équipement (registre, nœud, DB…). L'adresse, le type et la mise à l'échelle se règlent ensuite dans le panneau de détail. |
| **Internal** | Valeur conservée dans la mémoire du boîtier, écrite par la logique, les équations ou un opérateur. |
| **Calculated** | Résultat d'une expression en Structured Text, écrite ensuite dans le panneau de détail. |

La fenêtre de création se présente ainsi.

![Fenêtre New variable : choix du type Acquisition point, Internal ou Calculated, équipement et nom de la variable](./configuration-2.png)

Le nom d'une variable accepte les lettres sans accent, les chiffres et `_`, sans commencer par un chiffre. Le point sert uniquement à former un groupe : `Pompe1.Marche` place la variable `Marche` dans le groupe `Pompe1`.

Pour une variable mémoire, vous pouvez aussi utiliser la ligne **New memory variable** en bas du tableau : nom, **Type**, **Initial value** et case **Retain**. Avec **Retain**, la dernière valeur est enregistrée sur le disque et restaurée au démarrage ; sans, la variable repart de sa valeur initiale à chaque démarrage.

### Lire les variables d'un équipement

Pour un équipement OPC UA ou BACnet, le bouton **Browse** liste les variables que l'équipement expose :

1. Sélectionnez l'équipement dans la liste de gauche : le bouton **Browse** apparaît dans la ligne de boutons (ou dans le menu **More**).
2. Cliquez sur **Browse**.
3. Cochez les variables à ajouter, ou utilisez la recherche.
4. Cliquez sur **Add n variables**.

Le nom, le type, l'unité et la catégorie sont pré-remplis et restent modifiables dans le tableau.

:::note
Modbus et S7 ne permettent pas de lister les variables d'un équipement. Saisissez les adresses à la main, ou importez votre table d'adresses en CSV (voir plus bas).
:::

## Le tableau des variables

Chaque ligne correspond à une variable. Les colonnes, de gauche à droite :

| Colonne | Contenu |
|---|---|
| **Rep.** | Pastille à cocher : la variable figure dans les rapports du boîtier (PDF, e-mail, CSV), avec sa courbe et ses statistiques. 10 variables au maximum ; au-delà, utilisez l'envoi au portail. |
| **Name** | Nom de la variable. |
| **Status** | Icônes des rôles de la variable (voir plus bas). |
| **Address** | Adresse sur l'équipement. |
| **Type** | Type de donnée. |
| **Unit** | Unité. |
| **Value** | Valeur actuelle, en mode **Go online**. |
| **Category** | **Measure**, **State**, **Alarm** ou **Counter**. |
| **Thresholds** | Seuils d'alarme configurés. |
| **Interval** | Période de lecture, héritée de l'équipement ou propre à la variable. |
| **Control** | Écriture autorisée depuis l'extérieur. |
| **History** | Réglage d'historique : Δ = sur changement, période = périodique, P = envoyée au portail. |
| **Description** | Texte affiché dans myHexa à côté de la valeur. |

Faites glisser le bord d'un en-tête pour changer la largeur d'une colonne ; double-cliquez dessus pour l'ajuster au contenu.

Pour vous déplacer dans le tableau :

- **Recherche** : le champ de recherche filtre sur le nom, l'adresse et l'unité ;
- **Filtres de colonne** : chaque en-tête possède son propre filtre ; **Clear filters** les efface tous ;
- **Group** : regroupe les lignes par équipement (**By device**) ou par groupe de variables (**By group**). Selon la largeur de l'écran, ce choix est dans la ligne de boutons ou dans le menu **More** ;
- **With logic** : n'affiche que les variables utilisées par la logique (équations, programmes, pilotages) ;
- **Show diagnostics** : affiche le groupe `_Diag` de chaque équipement et les variables du système.

Au clavier : les flèches pour se déplacer, **Entrée** pour modifier une cellule, **Espace** pour sélectionner une ligne, **Maj + clic** pour une plage, **Ctrl + A** pour tout sélectionner.

### Valeurs en direct

Cliquez sur **Go online** pour afficher les valeurs actuelles dans la colonne **Value**. Une colonne **Quality** apparaît alors à sa droite et indique la fiabilité de chaque valeur :

| Qualité | Signification |
|---|---|
| **OK** | Valeur lue normalement. |
| **Stale** | Dernière valeur connue : la liaison avec l'équipement est coupée, ou la valeur n'a pas été rafraîchie depuis plus de 5 fois sa période de lecture (10 s minimum). |
| **Bad** | L'équipement répond, mais la lecture de cette variable a échoué. Survolez la qualité pour lire le message d'erreur du moteur. |
| **No&nbsp;value** | Aucune valeur reçue. |

La colonne **Status** affiche une icône par rôle de la variable : **Acquired**, **Calculated**, **Logic**, **Alarm**, **Historized**, **Command**. Le filtre de cette colonne (**All**, sous l'en-tête **Status**) permet de n'afficher que les variables qui portent certaines icônes : par exemple **Logic** pour ne voir que les variables utilisées par la logique.

## Régler une variable

Cliquez sur une ligne pour ouvrir ses réglages dans le panneau de détail. Le panneau est découpé en sections :

| Section | Contenu |
|---|---|
| **Identity** | Nom, description, unité. |
| **Value source** | Adresse sur l'équipement, type de donnée (**Format**), ordre des octets. Une variable interne n'a pas d'origine. |
| **Category** | Catégorie de la variable. |
| **myHexa and reports** | Envoi de l'historique au portail myHexa et présence dans les rapports. |

Le panneau de détail se présente ainsi.

![Panneau de détail d'une variable Modbus : sections Identity, Value source, Category, myHexa and reports, puis réglages complémentaires avec leur bouton Add](./configuration-3.png)

### Catégorie et description

Choisissez la catégorie qui correspond à la nature de la valeur : **Measure**, **State**, **Alarm** ou **Counter**. Certaines catégories ne sont pas proposées selon le type : un booléen ou un texte ne peut pas être une mesure, un texte ne peut être qu'un état.

La **Description** est affichée dans myHexa à côté de la valeur.

### Mise à l'échelle

La mise à l'échelle convertit la valeur brute lue sur l'équipement :

```text
valeur = brut × facteur + décalage
```

Par exemple, un registre qui renvoie `235` pour 23,5 °C se règle avec un facteur de `0.1` et un décalage de `0`. La mise à l'échelle ne s'applique qu'aux nombres.

### Réglages complémentaires

Sous les sections principales, le panneau liste les réglages facultatifs. Un réglage non utilisé est marqué **Not configured** : cliquez sur **Add** pour l'activer. Seuls les réglages possibles pour la variable sont proposés.

| Réglage | Usage |
|---|---|
| **Control** | Autoriser l'écriture de la variable depuis l'extérieur, avec limites min / max. |
| **Alarm** | Seuils, alarmes sur période, niveau d'alarme. Ce réglage est proposé avec la catégorie **Alarm**. |
| **History** | Mode d'enregistrement de l'historique. |
| **Acquisition** | Période de lecture propre à la variable, au lieu de celle de l'équipement. |
| **Scaling** | Facteur et décalage. |
| **OPC UA subscription** | Échantillonnage, taille de file et bande morte d'un abonnement OPC UA. |
| **Driven by equation** | Le boîtier écrit lui-même la variable à partir d'une expression. |

Pour retirer une section, cliquez sur **Remove** : ses réglages reviennent à leur valeur par défaut.

Pour aller plus loin :

- l'historique : [Historisation des données](/acquisition/history/) ;
- l'écriture et le pilotage par équation : [Équations et logique](/acquisition/logic/) ;
- les alarmes : [Alarmes](/monitoring/alarms/) ;
- les lots : [Gestion des lots](/monitoring/batches/).

### Renommer une variable

Quand vous renommez une variable, le configurateur met à jour automatiquement les expressions, programmes et serveurs qui l'utilisent. La fenêtre **Rename** liste ces références avant de confirmer.

## Modifier plusieurs variables à la fois

1. Sélectionnez les lignes (**Espace**, **Maj + clic**, ou **Ctrl + A**).
2. Le panneau **Bulk edit** remplace le panneau de détail.
3. Renseignez seulement les champs à changer : **Category**, **Unit**, **Interval**, **Control**, **History**. Un champ laissé vide reste inchangé.
4. Cliquez sur **Apply to selection**.

Le panneau indique combien de lignes sont concernées par chaque champ. Les réglages qui n'ont pas de sens pour une variable sont ignorés : un texte n'a pas d'unité, une variable calculée n'a pas de période de lecture.

Le bouton **Remove rows** supprime les lignes sélectionnées. La suppression ne devient effective qu'après **Save**.

![Panneau Bulk edit pour 12 variables : champs Category, Unit, Interval et Control, bouton Apply to selection](./configuration-4.png)

## Groupes et modèles

### Groupes de variables

Le point dans un nom de variable crée un groupe : `Pompe1.Marche`, `Pompe1.Defaut` et `Pompe1.Debit` forment le groupe `Pompe1`. Il n'y a rien d'autre à créer : le groupe existe dès qu'une variable porte ce préfixe.

Par défaut, le tableau n'affiche pas les groupes (**Group : None**). Pour les voir :

1. Ouvrez le menu **More** (ou, sur un écran large, la liste **Group : None** de la ligne de boutons).
2. Choisissez **Group : By group**.
3. Chaque groupe apparaît sous une ligne d'en-tête, avec son nombre de variables. Cliquez sur la flèche pour le replier ou le déplier.

L'icône crayon **Rename group**, sur la ligne d'en-tête, renomme d'un coup toutes les variables du groupe et met à jour les équations, pilotages et fonctions qui les utilisent.

:::note
Les programmes Ladder et Structured Text ne sont pas réécrits par le renommage d'un groupe. Cliquez sur **Validate** après le renommage pour vérifier qu'ils fonctionnent toujours.
:::

### Modèles de structure

Un modèle reproduit un groupe de variables sur plusieurs équipements identiques (plusieurs pompes, plusieurs compresseurs) :

1. Créez et réglez le groupe une première fois (ex : `Pompe1`).
2. Ouvrez **More > Templates**, puis **Template from a group**, choisissez le groupe et nommez le modèle.
3. Pour créer une nouvelle instance, choisissez le modèle, donnez le **New instance name** (ex : `Pompe2`) et le **Target device**.
4. Indiquez les adresses : **Offset from template addresses** décale toutes les adresses du modèle, **Address per member** permet de saisir chaque adresse.
5. Cliquez sur **Create n variables**, puis sur **Save**.

Les membres, types, unités et descriptions sont repris du modèle. Dans les équations, le nom du groupe est remplacé par celui de la nouvelle instance.

## Importer et exporter en CSV

### Exporter

**More > Export CSV** télécharge le fichier `dataplug-variables.csv`. Il contient les lignes sélectionnées, sinon les variables de l'équipement affiché, sinon toutes les variables.

### Importer

L'import ajoute ou met à jour les variables d'un équipement à partir d'un fichier au même format que l'export :

1. Ouvrez **More > Import CSV**.
2. Choisissez l'équipement dans **Import into device**.
3. Choisissez le **Import mode** :
   - **Add only (existing names are left untouched)** ;
   - **Add and update (existing names are updated)**.
4. Cliquez sur **Choose a CSV file…**.
5. Vérifiez l'aperçu : chaque ligne est marquée **Add**, **Update**, **Unchanged** ou **Error**, avec le détail des colonnes modifiées.
6. Cliquez sur **Apply n rows**, puis sur **Save**.

![Aperçu d'un import CSV : lignes marquées Add, Update et Error, colonnes modifiées, bouton Apply](./configuration-5.png)

Le séparateur (`;` ou `,`) et le séparateur décimal (virgule ou point) sont détectés automatiquement. Un fichier enregistré par Excel en « ANSI » est accepté : vérifiez alors les accents dans l'aperçu.

:::tip
Cliquez sur **Download CSV template** pour obtenir un fichier d'exemple avec des lignes valides pour le protocole de l'équipement choisi. C'est le plus sûr pour préparer une table d'adresses Modbus ou S7.
:::

Les lignes en erreur sont ignorées, les autres sont appliquées. Rien n'est envoyé au boîtier avant **Save**.

## Enregistrer la configuration

Toutes vos modifications restent en attente dans la page jusqu'à l'enregistrement. Leur nombre s'affiche à côté du bouton **Save**.

1. Cliquez sur **Validate** pour faire vérifier la configuration par le moteur sans l'envoyer (facultatif).
2. Cliquez sur **Save**. L'enregistrement se déroule en trois étapes : **Preparing and checking**, **Sending and applying by the engine**, **Reading the configuration back**.
3. À la fin, **Save complete** confirme que le moteur applique la nouvelle configuration.

Si le moteur refuse la configuration, la fenêtre **Save refused** liste les erreurs. Cliquez sur **Show** à côté d'une erreur pour sélectionner la variable concernée, corrigez-la, puis enregistrez à nouveau.

Pour abandonner toutes les modifications en attente, cliquez sur l'icône **Discard** puis sur **Discard changes** : le tableau revient à la dernière configuration enregistrée.

:::caution
Si le message **The box changed since you loaded it: reload before saving.** s'affiche, quelqu'un d'autre a modifié la configuration pendant que vous travailliez. Rechargez la page avant d'enregistrer : vos modifications en attente seront perdues.
:::

## Dépannage

**Le bouton Save est grisé.** Aucune modification n'est en attente, un enregistrement est en cours, ou votre rôle ne permet pas d'enregistrer. Survolez le bouton pour voir la raison.

**Un équipement affiche Not connected.** La liaison avec l'équipement est coupée ou en échec. Vérifiez l'adresse, le port et le câblage, puis les réglages de l'équipement dans **Settings**, en vous aidant de [Paramètres des équipements par protocole](/acquisition/devices/).

**Une variable affiche la qualité Bad.** L'équipement est joignable mais la lecture de cette variable échoue. Survolez la qualité pour lire le message d'erreur du moteur, puis vérifiez l'adresse et le type de donnée de la variable.

**Browse ne trouve rien.** Modbus et S7 ne permettent pas de lister les variables : saisissez les adresses ou importez un CSV. Pour OPC UA et BACnet, vérifiez d'abord que l'équipement est connecté.
