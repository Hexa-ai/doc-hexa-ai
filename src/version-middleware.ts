// Versions de HAI-OS (voir VERSIONS dans src/sections.mjs).
//
// Une section versionnee a deux groupes dans le menu : la version courante et
// l'archive. Sur une page qui appartient a l'une des deux versions, on retire
// le groupe de l'autre. Les pages communes gardent les deux : le CSS masque
// celui qui ne correspond pas au choix du lecteur (src/styles/hexa.css).
// Les liens precedent / suivant ne passent jamais d'une version a l'autre.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { VERSIONS } from './sections.mjs';

type Entree = { type: 'link'; href: string } | { type: 'group'; entries: Entree[] };

const archive = `/${VERSIONS.archive.dossier}/`;
const sansLocale = (href: string) => href.replace(/^\/en(?=\/)/, '');
const estArchive = (href: string) => sansLocale(href).startsWith(archive);
const estCouranteVersionnee = (href: string) =>
  VERSIONS.sections.some((s: string) => sansLocale(href).startsWith(`/${s}/`));

const liens = (e: Entree): string[] => (e.type === 'link' ? [e.href] : e.entries.flatMap(liens));

export const onRequest = defineRouteMiddleware(async (context, next) => {
  await next();
  const route = context.locals.starlightRoute;
  const page = context.url.pathname;
  const pageArchivee = estArchive(page);
  const pageCourante = estCouranteVersionnee(page);

  // Lien interdit depuis cette page : vers l'autre version.
  const autreVersion = (href: string) =>
    pageArchivee ? estCouranteVersionnee(href) : estArchive(href);

  if (pageArchivee || pageCourante) {
    route.sidebar = (route.sidebar as Entree[]).filter(
      (e) => !(e.type === 'group' && liens(e).some(autreVersion)),
    ) as typeof route.sidebar;
  }
  for (const sens of ['prev', 'next'] as const) {
    const lien = route.pagination[sens];
    if (lien && autreVersion(lien.href)) route.pagination[sens] = undefined;
  }
});
