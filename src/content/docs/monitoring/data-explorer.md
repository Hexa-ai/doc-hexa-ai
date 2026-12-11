---
title: "Data-Explorer"
description: "Afficher l'historique et les valeurs en direct des variables du HAI-P200-4G : courbes, comparaison de périodes, agrégation, vues enregistrées et export CSV."
sidebar:
  order: 1
---

Le Data-Explorer affiche les données enregistrées par le Data-Plug sous forme de courbes ou de tableau. Il sert à analyser une période passée, à suivre les valeurs en direct, à comparer deux périodes ou à exporter les données en CSV.

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Des variables historisées : leur réglage **History** n'est pas sur **Off** (voir [Historisation des données](/acquisition/history/)).

## Ouvrir le Data-Explorer

Ouvrez **Data & Monitoring > Data-Explorer**. La barre du haut regroupe le mode, la période, l'affichage et les actions. Le panneau **Curves** liste les variables tracées.

<figure class="wide">

![Data-Explorer en mode Historical : barre du haut avec le mode, la période et les boutons Save et Export CSV, panneau Curves avec deux variables sur deux axes, courbes sur 1 heure](./data-explorer-1.png)

</figure>

## Choisir le mode

**Mode** propose trois choix :

| Mode | Usage |
|---|---|
| **Historical** | Analyser une période passée. |
| **Live** | Suivre les valeurs en direct, sur une fenêtre glissante. |
| **Batch** | Afficher la période exacte d'un lot de production (voir [Gestion des lots](/monitoring/batches/)). |

### Période en mode Historical

**Time range** propose 15 min, 1 h, 6 h, 12 h, 1 jour, 3 jours, 7 jours, 30 jours, ou **Custom**. Avec **Custom**, saisissez le début et la fin dans **From** et **To**, dans le menu **Options**.

Zoomez avec la molette de la souris sur le graphique, ou avec la barre de défilement placée dessous : la zone visible est relue avec plus de détail. **Full range** annule le zoom.

### Fenêtre en mode Live

**Live window** règle la durée affichée : 1, 5, 10, 15, 30 ou 60 minutes (10 par défaut). Les nouvelles valeurs s'ajoutent à droite au fil de l'eau.

## Ajouter des courbes

1. Dans le panneau **Curves**, cliquez sur **Add a curve**.
2. Choisissez la variable dans **Choose a variable…**. Le champ **Search a variable…** filtre la liste.
3. Réglez la courbe si besoin :
   - **Colour** : couleur de la courbe ;
   - **Curve type** : **Auto curve**, **Smooth**, **Straight** ou **Steps** ;
   - **Left / right axis** : place la courbe sur un second axe, à droite, utile pour deux grandeurs d'échelles différentes (une température et une pression, par exemple) ;
   - **Show / hide** : masque la courbe sans la retirer ;
   - **Remove** : la retire.

### Tracés selon la catégorie

Le Data-Explorer choisit le tracé selon la catégorie de la variable :

| Catégorie | Tracé |
|---|---|
| Mesure | Courbe |
| État, alarme | Graphique en escalier, chaque variable sur sa propre bande |
| Compteur | Total par intervalle, en barres |
| Position | Tracé du parcours, sous le graphique, avec le point de départ et le point d'arrivée |

Une variable booléenne est toujours tracée en escalier 0/1, quelle que soit sa catégorie.

### Lignes de seuil

**Threshold lines** ajoute à une courbe des lignes horizontales en pointillés. Cliquez sur **Free line**, puis saisissez la valeur, un libellé et une couleur.

## Régler l'agrégation et l'affichage

Le menu **Options** regroupe :

**1\. Measures: step** — intervalle de calcul des mesures : **Raw** (valeurs brutes), **Second**, **Minute**, **5 minutes**, **Hour**, **Day**, **Week** ou **Month**. Les pas trop fins pour la période ne sont pas proposés ; **Raw** n'est disponible que jusqu'à 2 heures.

**2\. Function** — calcul appliqué sur chaque intervalle : **Average**, **Minimum** ou **Maximum**.

**3\. Counters: total per** — intervalle de cumul des compteurs : **Hour**, **Day**, **Week** ou **Month**.

**4\. Connect points** — relie toujours les points d'une courbe, même à travers un trou. Décochée, les trous restent visibles.

**5\. Markers** — points sur la courbe : **Auto (few points)**, **Always** ou **Hidden (line only)**.

Sous le graphique, une mention indique si les valeurs sont brutes (**Raw values**) ou agrégées, et le nombre de points.

## Comparer deux périodes

Dans **Options**, cochez **Compare with another period**, puis choisissez **Start of compared period**. La période comparée, de même durée, se superpose à la période affichée.

## Afficher les textes et les dates

**Display** bascule entre **Curves** et **Table**. Le tableau liste, horodatées, les valeurs des variables de type texte ou date, qui ne se tracent pas en courbe.

- **Filter (value or name)** filtre les lignes.
- **Sort by time** trie du plus ancien au plus récent, ou l'inverse.
- **Add the selected curves** ajoute au tableau les variables des courbes.
- **Export table as CSV** exporte toutes les lignes filtrées de la période, jusqu'à 100 000.

En mode **Live**, le tableau se rafraîchit toutes les 5 secondes.

## Enregistrer une vue

Une vue garde les variables, leurs réglages, la période et les options.

- **Save** enregistre la vue en cours.
- Le menu **Views** permet de **Save as…**, **Rename view**, **Delete view** et **Set as default view**. La vue par défaut s'ouvre à l'arrivée sur la page. Les vues enregistrées apparaissent aussi sous **Data-Explorer** dans le menu de navigation.

## Exporter en CSV

**Export CSV** télécharge les valeurs des courbes affichées, sur la période affichée.

## Afficher les photos des caméras

Si des caméras sont configurées, **Photos** affiche sur le graphique des repères aux instants où une photo a été prise. Cliquez sur un repère pour ouvrir la photo, la parcourir avec **Previous photo** et **Next photo**, ou la télécharger avec **Download photo**. **Cameras shown** choisit les caméras affichées.

## Accès invité

Si l'administrateur a ouvert le Data-Explorer aux invités (voir [Accès invité](/network/guest-access/)), un invité peut consulter les courbes et exporter les données, mais il ne peut pas enregistrer de vue.

## Dépannage

**« No data for this period. »** Aucune valeur enregistrée sur la période : élargissez **Time range**, ou vérifiez le réglage **History** de la variable.

**Une variable texte ou date n'apparaît pas dans les courbes.** Ces variables ne se tracent pas : passez en **Table**.

**La courbe est en marches au lieu d'une ligne.** La variable est en catégorie État ou Alarme, ou **Curve type** est sur **Steps**.
