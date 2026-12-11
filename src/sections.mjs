// Nom du site. Il apparait dans l'en-tete, dans le titre des onglets et en
// tete des fichiers destines aux modeles de langage : une seule definition
// evite qu'il change a un endroit et pas aux autres.
export const TITRE = { fr: 'HAI-Doc', en: 'HAI-Docs' };

// Sections de la documentation — source unique.
//
// Le menu lateral (astro.config.mjs) et les index destines aux modeles de
// langage (src/pages/llms*.txt.js) lisent tous les deux cette liste. Ajouter
// une section ici la fait apparaitre des deux cotes, dans le meme ordre, et
// evite qu'un libelle change d'un cote sans changer de l'autre.
//
// L'ordre est celui du menu, et il suit le cycle de la donnee : on raccorde
// l'appareil, on le met sur le reseau, on acquiert, on visualise, on alerte.
// Dix articles dans une seule section devenaient illisibles.
export const SECTIONS = [
  { dossier: 'getting-started', fr: 'Démarrage', en: 'Getting started' },
  { dossier: 'network', fr: 'Réseau & accès', en: 'Network & access' },
  { dossier: 'acquisition', fr: 'Acquisition', en: 'Acquisition' },
  { dossier: 'monitoring', fr: 'Visualisation', en: 'Visualisation' },
  { dossier: 'alerts', fr: 'Alertes & rapports', en: 'Alerts & reports' },
  { dossier: 'integration', fr: 'Intégration', en: 'Integration' },
  { dossier: 'system', fr: 'Système & sécurité', en: 'System & security' },
  { dossier: 'hardware', fr: 'Matériel', en: 'Hardware' },
];

// Page seule, hors section : les notes de version ne relevent d'aucun theme.
export const NOTES_DE_VERSION = {
  fichier: 'release-notes',
  fr: 'Notes de version',
  en: 'Release notes',
};

// Portail myHexa (my.hexa-ai.fr) : documentation distincte de celle du contrôleur.
// Elle a son propre menu (sujet « Portail myHexa » du sélecteur en haut du menu
// latéral), pour ne pas mêler les écrans du portail aux réglages de la box.
export const PORTAIL = {
  dossier: 'portal',
  fr: 'Portail myHexa',
  en: 'myHexa portal',
  sections: [
    { dossier: 'portal/getting-started', fr: 'Prise en main', en: 'Getting started' },
    { dossier: 'portal/guides', fr: 'Guides pas à pas', en: 'Step-by-step guides' },
    { dossier: 'portal/projects', fr: 'Projets', en: 'Projects' },
    { dossier: 'portal/fleet', fr: 'Carte et box', en: 'Map and boxes' },
    { dossier: 'portal/dashboards', fr: 'Tableaux de bord', en: 'Dashboards' },
    { dossier: 'portal/synoptics', fr: 'Synoptiques et schémas', en: 'Synoptics and diagrams' },
    { dossier: 'portal/alarms', fr: 'Alarmes & terrain', en: 'Alarms & field' },
    { dossier: 'portal/administration', fr: 'Administration', en: 'Administration' },
  ],
};

// Versions de HAI-OS — source unique.
//
// La racine du site decrit la version courante. L'ancienne documentation des
// sections listees dans `sections` est gardee sous src/content/docs/<archive>/
// (et en/<archive>/ pour l'anglais), avec les memes noms de fichier. Un
// selecteur en haut de page passe d'une version a l'autre
// (src/components/VersionSelect.astro) ; les pages hors de ces sections sont
// communes aux deux versions et ne sont ecrites qu'une fois.
//
// Quand une autre section change avec le nouveau moteur : copier ses pages
// actuelles sous <archive>/ (et en/<archive>/) avant de les reecrire, puis
// ajouter son dossier a `sections`.
export const VERSIONS = {
  courante: { cle: 'courante', label: '≥ 1.3.14' },
  archive: { cle: '1.3.13', dossier: '1-3-13', label: '≤ 1.3.13' },
  sections: ['getting-started', 'acquisition', 'monitoring', 'alerts', 'integration'],
};
