---
title: "Équations et logique"
description: "Calculer des variables, piloter des sorties, écrire ou forcer une valeur et programmer le HAI-P200-4G en Ladder ou en Structured Text."
sidebar:
  order: 5
---

Le Data-Plug ne se contente pas de lire des valeurs : il peut calculer de nouvelles variables, écrire sur vos équipements et exécuter des programmes, comme un petit automate. Cette page présente ces fonctions, de la plus simple (une équation sur une variable) à la plus complète (un programme Ladder ou Structured Text).

## Prérequis

- Un HAI-P200-4G avec HAI-OS.
- Des variables configurées dans le Data-Plug (voir [Configurer l'acquisition](/acquisition/configuration/)).

:::danger
Le HAI-P200-4G n'est pas un équipement de sécurité des personnes ou des machines. N'utilisez pas ses équations ou ses programmes pour un arrêt d'urgence, un verrouillage ou toute autre fonction de sécurité : ces fonctions doivent rester câblées ou confiées à un équipement de sécurité dédié.
:::

## Choisir le bon outil

| Besoin | Outil | Où |
|---|---|---|
| Calculer une valeur à partir d'autres (somme, conversion, condition) | Variable calculée | Onglet **Variables** |
| Réutiliser un même calcul sur plusieurs variables | Fonction | **More > Functions** |
| Écrire automatiquement une consigne ou une commande sur un équipement | **Driven by equation** | Panneau de détail de la variable |
| Tester une sortie à la main, pendant une mise en service | **Write** ou **Force** | Colonne **Value**, en mode **Go online** |
| Enchaîner des étapes, des temporisations, une logique de commande complète | Programme Ladder ou Structured Text | Onglet **Logic** |

Toutes les expressions s'écrivent en Structured Text (norme IEC 61131-3).

## Créer une variable calculée

1. Dans l'onglet **Variables**, cliquez sur **+ Variable**.
2. Choisissez le type **Calculated**, l'équipement de rattachement et le nom de la variable, puis cliquez sur **Create variable**.
3. Dans le panneau de détail, écrivez l'expression dans le champ **Equation**, par exemple `Pompe1.Debit + Pompe2.Debit`.
4. Choisissez l'**Execution** (voir ci-dessous).
5. Cliquez sur **Save**.

Pendant la saisie, commencez à taper un nom de variable pour obtenir des suggestions. Le bouton **Expand editor** ouvre un éditeur plus grand, avec numéros de ligne, exemples (**Examples**) et aide à la syntaxe (**Syntax help**) : opérateurs, comparaisons, logique booléenne, fonctions mathématiques, temporisations, détection de front et régulateur PID.

Une expression peut tenir sur une ligne, ou former un petit programme qui affecte le résultat avec `RESULT := valeur;`.

![Panneau de détail d'une variable calculée : champ Equation avec une expression en Structured Text, choix Execution et aperçu du résultat](./logic-1.png)

### Choisir l'exécution

**On change (no period)** — l'expression est recalculée à chaque changement de l'une de ses entrées.

**Cyclic, every** — l'expression est recalculée seulement à cette période, de 10 à 60 000 ms (100 ms recommandé), et pas à chaque changement d'entrée. Les temporisations (`ton`, `tof`), les mémoires, le PID et les signaux de vie ont besoin d'une période.

**Task** — l'expression est calculée à chaque cycle d'une tâche de l'onglet **Logic** (voir plus bas).

## Créer une fonction

Une fonction regroupe un calcul que vous utilisez sur plusieurs variables, par exemple la conversion d'une entrée analogique.

1. Ouvrez **More > Functions**.
2. Cliquez sur **New function**, en bas de la liste de gauche, et écrivez la fonction en Structured Text dans le champ **Source** :

```text
// Convertit une entrée analogique brute 0–27648 en pourcentage.
FUNCTION Pourcentage : REAL
VAR_INPUT brut : REAL; END_VAR
  Pourcentage := brut / 27648.0 * 100.0;
END_FUNCTION
```

3. Testez-la dans l'encadré **Try it**, en bas de la fenêtre : saisissez une valeur pour chaque paramètre et lisez le résultat à droite. L'encadré n'apparaît que lorsque la fonction ne contient pas d'erreur.
4. Utilisez-la dans vos équations : `Pourcentage(Cuve1.Niveau_Brut)`.
5. Cliquez sur **Save** dans le configurateur : les modifications de fonctions ne s'appliquent qu'à l'enregistrement.

Seuls les paramètres sont visibles dans une fonction. Elle peut appeler les fonctions intégrées et d'autres fonctions, mais pas elle-même. **Used by** liste les variables qui l'utilisent : une fonction utilisée ne peut pas être supprimée.

**Export** et **Import** échangent la bibliothèque de fonctions avec un autre boîtier, sous forme de fichier `dataplug-functions.json`.

## Piloter une variable par une équation

Avec **Driven by equation**, le boîtier calcule une valeur et l'écrit lui-même sur l'équipement : une consigne, une commande de marche, une sortie régulée.

La variable doit être écrivable et avoir le réglage **Control** activé. Dans son panneau de détail, cliquez sur **Add** dans le réglage **Driven by equation**, puis :

**1\. Value expression** — l'expression qui donne la valeur à écrire.

**2\. Enable condition** — condition booléenne qui active le pilotage (ex : `Marche_Auto AND Temp_T101 > 5`). Vide = toujours actif.

**3\. When disabled** — ce que fait la sortie quand la condition est fausse : **Hold last value**, **Set to a fixed value** ou **Stop writing**.

**4\. Bad input quality** — ce que fait la sortie si une variable utilisée dans l'expression n'est pas lue correctement (équipement hors ligne, mauvaise qualité), au lieu d'agir sur une valeur périmée.

**5\. Write protection** — **Write only on change**, **Deadband (±)** et **Minimum write interval**, pour limiter le nombre d'écritures.

Tant que la variable est pilotée, le boîtier est le seul à l'écrire : les écritures manuelles depuis le portail et Node-RED sont refusées.

:::caution
Beaucoup d'équipements enregistrent leurs holding registers en mémoire flash, qui s'use après environ 100 000 écritures. Réglez **Minimum write interval** et **Write only on change** en conséquence : le configurateur affiche le nombre maximal d'écritures par jour.
:::

## Écrire ou forcer une valeur

Pour un essai ou une mise en service, vous pouvez imposer une valeur à la main :

1. Cliquez sur **Go online**.
2. Dans la colonne **Value**, cliquez sur l'icône crayon **Write or force the value** de la variable.
3. Saisissez la valeur : un interrupteur pour un booléen, un champ pour un nombre.
4. Cliquez sur :
   - **Write** : la valeur est envoyée une fois ; la logique peut la réécrire au cycle suivant ;
   - **Force** : la valeur est maintenue, la logique ne peut plus la changer, jusqu'à la libération. Confirmez avec **Confirm force**.

Le forçage s'impose à tous les lecteurs de la variable et il est enregistré à votre nom. Il reste actif tant que la page est ouverte ; le moteur le libère au plus tard 60 minutes après sa fermeture. Pour libérer une variable forcée, rouvrez la même fenêtre et cliquez sur **Release**.

Le badge **n forced** de la ligne de boutons indique le nombre de valeurs forcées. Cliquez dessus pour voir la liste, libérer une valeur (**Release**) ou toutes (**Release all**).

![Fenêtre d'écriture d'une variable booléenne en mode Go online : interrupteur de valeur et boutons Write et Force](./logic-2.png)

Une valeur texte ne peut pas être forcée, ni une variable écrite par la logique depuis l'onglet **Variables**. Le boîtier accepte au plus 32 valeurs forcées en même temps.

## Programmer dans l'onglet Logic

L'onglet **Logic**, en haut à droite de la page **Data-Plug configurator**, ouvre l'éditeur de programmes. Il est organisé comme un logiciel d'automate :

| Élément | Rôle |
|---|---|
| **Programs** | Programmes en Ladder (LD) ou en Structured Text (ST). |
| **Global variables (GVL)** | Listes de variables partagées entre programmes. |
| **Functions** | Calculs sans mémoire : mêmes entrées, même résultat. |
| **Function blocks (FB)** | Blocs avec mémoire : temporisation, compteur, détection de front. |
| **Types (DUT)** | Types et structures personnalisés. |
| **Libraries** | Bibliothèques de blocs, dont la bibliothèque système **HAI_Io** (entrées, sorties, moteurs, vannes, variateurs, seuils). |
| **Tasks** | Ordre et période d'exécution des programmes. |

<figure class="wide">

![Onglet Logic : arborescence du projet à gauche (programmes, listes de variables globales, fonctions, blocs), programme Ladder ouvert au centre, barre avec Compile et Save](./logic-3.png)

</figure>

### Créer un programme

1. Dans l'arborescence, faites un clic droit puis **New program**, et choisissez **Ladder program (LD)** ou **Structured Text program (ST)**.
2. Écrivez le programme. Les variables du Data-Plug s'utilisent directement par leur nom (`Pompe1.Marche`).
3. Réglez son exécution dans **Runs** :
   - **In a task** : le programme s'exécute à chaque cycle de sa tâche ;
   - **Own period** : le programme a sa propre période ;
   - **Sub-program** : le programme ne s'exécute que lorsqu'un autre l'appelle avec `call("Nom")`.
4. Cliquez sur **Compile** pour vérifier tout le projet sans l'enregistrer. Les erreurs et avertissements s'affichent dans **Messages**.
5. Cliquez sur **Save** (Ctrl S).

Un programme Ladder peut être converti en Structured Text avec **Convert to Structured Text…**. Le Ladder est redessiné à partir du texte quand vous y revenez. Sur un téléphone, le Ladder se consulte mais ne se modifie pas ; les programmes ST restent modifiables.

### Organiser les tâches

Dans **Tasks**, créez une tâche avec **New task**, réglez sa période et faites-y glisser les programmes. Les programmes d'une tâche s'exécutent dans l'ordre de la liste, comme vous l'avez écrit. Si un programme lit une variable écrite par un programme placé plus bas dans la même tâche, il obtient la valeur du cycle précédent : le compilateur l'avertit.

En mode en ligne, chaque tâche affiche sa dernière durée de cycle, sa durée maximale et ses dépassements (**overruns**).

### Publier des variables vers le Data-Plug

Toutes les variables d'une liste de variables globales (GVL) sont publiées automatiquement dans le Data-Plug sous le nom `NomDeLaListe.variable`. Elles apparaissent dans l'onglet **Variables**, où elles sont en lecture seule : leur déclaration se modifie dans l'onglet **Logic**. Vous pouvez ensuite les historiser, les envoyer à myHexa ou les exposer par les serveurs, comme toute variable.

### Suivre le programme en ligne

Le bouton **Online** affiche les valeurs lues dans le boîtier, environ quatre fois par seconde, directement dans le Ladder ou le texte du programme. L'édition est alors verrouillée : repassez en **Offline** pour modifier.

En ligne, double-cliquez sur une valeur (ou faites un clic droit) pour l'écrire ou la forcer. Dans cet onglet, la fenêtre de forçage propose en plus une durée, **Expires in** : **Until released**, 1, 10, 30 ou 60 minutes. Le badge **F** reste visible sur une valeur forcée.

Les erreurs survenues pendant l'exécution sont signalées par le badge **n runtime errors**.

## Dépannage

**Une variable calculée affiche une erreur.** Vérifiez les noms de variables (le configurateur signale **Unknown variable**) et les divisions par zéro. Une variable texte ne peut pas être utilisée dans une équation.

**Une temporisation ou un PID ne fonctionne pas.** L'exécution est sans doute **On change** : passez-la en **Cyclic** ou dans une tâche.

**La sortie pilotée n'est pas écrite.** Vérifiez l'**Enable condition**, le réglage **Control** de la variable et la qualité des variables utilisées dans l'expression.
