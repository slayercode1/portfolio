# Portfolio — Yann Clain

Mon portfolio de développeur web et mobile freelance : [yann-dev.fr](https://yann-dev.fr)

Pas de base de données : tout le contenu (textes, projets, réseaux sociaux,
stack technique) tient dans un seul fichier,
[`content/site.json`](content/site.json). Les pages sont générées statiquement
au build.

## Stack

- [Next.js 16](https://nextjs.org/) (App Router, output standalone)
- [React 19](https://react.dev/) + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Remotion](https://www.remotion.dev/) pour les vidéos d'aperçu des projets
- Bun pour les dépendances et les scripts ; le build et le serveur de
  production tournent sous Node 22 (le runtime Bun ne charge pas les modules
  serveur de Next 16.4)

## Développement

```bash
bun install
bun run dev
```

Le site tourne ensuite sur http://localhost:3000.

| Commande            | Rôle                                                   |
| ------------------- | ------------------------------------------------------ |
| `bun run dev`       | Serveur de développement                               |
| `bun run lint`      | ESLint sur tout le dépôt                               |
| `bun run typecheck` | Vérification des types (`tsc --noEmit`)                |
| `bun run test`      | Tests (`bun test`)                                     |
| `bun run build`     | Build de production                                    |
| `bun run video:*`   | Vidéos des projets, voir plus bas                      |

La CI lance `lint`, `typecheck` et `test` avant chaque build.

## Mettre à jour le contenu

Tout se modifie dans `content/site.json`. Les types sont déduits du JSON : une
clé manquante ou mal nommée fait échouer `bun run typecheck`.

| Clé            | Contenu                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------- |
| `socials`      | Liens réseaux sociaux : `name` et `url`. Affichés dans le hero et repris dans le JSON-LD (`sameAs`). |
| `technologies` | Liste de noms : stack affichée dans « À propos » et reprise dans le JSON-LD (`knowsAbout`). |
| `projects`     | Liste des projets, champs ci-dessous.                                                       |
| `fr.hero`      | `name`, `title`, `description`, `statement`, `ctaProjects`, `ctaContact`, `availability`, `location`. `name` et `statement` servent aussi à l'image Open Graph. |
| `fr.services`  | `title`, `description`, `items` (`key`, `title`, `description`, `tags`), `processTitle`, `process` (`key`, `title`, `description`), `pricing`. |
| `fr.about`     | `title`, `description`, `certificationsTitle`, `stackTitle`, `certifications` (`key`, `title`), `bio`. |
| `fr.projects`  | `title` et `description` de la section projets.                                             |
| `fr.contact`   | `title` et `description` de la section contact.                                             |

Champs d'un projet (`projects[]`) :

| Champ          | Obligatoire | Contenu                                                                 |
| -------------- | ----------- | ----------------------------------------------------------------------- |
| `title`        | oui         | Nom du projet                                                           |
| `subtitle`     | oui         | Contexte affiché après le numéro, au-dessus du titre (peut être vide)   |
| `description`  | oui         | Texte de la carte                                                       |
| `image`        | oui         | Chemin de l'image, par exemple `/images/projects/kodl.jpg`              |
| `imageAlt`     | non         | Texte alternatif ; sinon « Aperçu du projet <titre> »                   |
| `video`        | oui         | Vidéo jouée au survol, par exemple `/videos/kodl-preview.mp4`           |
| `technologies` | oui         | Liste de noms (peut être vide)                                          |
| `category`     | oui         | Pastille sur l'image, affichée telle quelle (`web`, `desktop`…)         |
| `websiteUrl`   | oui         | URL du site, ou `null`                                                  |
| `hasLiveUrl`   | oui         | `true` pour afficher le lien vers `websiteUrl`                          |

À chaque modification d'un texte visible, reformulation comprise, mettre à
jour la date correspondante dans `CONTENT_UPDATED_ON`
([`lib/seo.ts`](lib/seo.ts)) : `home` pour `site.json`, `legalNotice` et
`privacyPolicy` pour les pages légales. Ces dates alimentent le sitemap et les
pages légales.

## Vidéos et visuels de projets

- Images : `public/images/projects/<projet>.jpg`, référencées par `image`.
- Vidéos : générées avec Remotion à partir du dossier `video/` et écrites dans
  `public/videos/<projet>-preview.mp4`, référencées par `video`.

Pour ajouter ou modifier une vidéo :

1. Les briques communes (format 1440×900 à 30 i/s, polices, fonds, titres,
   curseur, transitions) sont dans [`video/kit.tsx`](video/kit.tsx).
2. Chaque projet a sa scène dans `video/scenes/<projet>.tsx`, qui exporte le
   composant et sa durée en images.
3. La scène est enregistrée dans la liste `PREVIEWS` de
   [`video/root.tsx`](video/root.tsx) (identifiant de composition, composant,
   durée).
4. `bun run video:studio` ouvre Remotion Studio pour la prévisualiser.
5. `bun run video:render` rend les quatre vidéos dans `public/videos/` ; un
   seul projet se rend avec `bun run video:render:<projet>` (`kodl`, `finder`,
   `seigos`, `orvexorm`). Un nouveau projet demande d'ajouter son script
   `video:render:<projet>` dans `package.json`.

## Build & déploiement

```bash
bun run build   # build de production
```

Le déploiement est automatisé : chaque push sur `main` vérifie le code, construit
l'image Docker, la publie sur GHCR puis la déploie sur le VPS. Pour revenir à une
version précédente, relancer le workflow « Deploy » à la main avec le SHA du commit
voulu dans le champ `tag`.

Pour tester l'image de production en local :

```bash
docker build -t portfolio .
docker run --rm -p 3000:3000 portfolio
```
