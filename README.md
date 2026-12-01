# Kitsune — Catalogue d'animes (Atelier React)

Application React permettant de découvrir des animes, de les rechercher par titre ou par genre, de consulter leurs fiches détaillées avec aperçu vidéo officiel dans une modale accessible, et de gérer ses favoris.

## Liens

- **Site hébergé** : https://kitsune-catalogue-animes.vercel.app/
- **Code source** : https://github.com/Shinoue-debug/kitsune-catalogue-animes

## Installation et lancement

Prérequis : Node.js 20+ (ou Bun 1.1+).

```sh
# 1. Installer les dépendances
npm install
# ou avec Bun
bun install

# 2. Lancer le serveur de développement
npm run dev
# ou
bun run dev
```

L'application démarre sur `http://localhost:8080`.

### Commandes utiles

```sh
npm run lint   # Vérification ESLint + Oxlint
npm test       # Exécution des tests unitaires Vitest
npm run build  # Build de production
```

## Sources des médias et métadonnées

- **Métadonnées** : API publique **AniList GraphQL** (`https://graphql.anilist.co`), utilisée uniquement pour les fiches (titres, affiches, synopsis, genres, notes, identifiant de bande-annonce). Aucun flux de streaming non autorisé n'est relié.
- **Bandes-annonces** : lecteurs officiels intégrés (`youtube-nocookie.com/embed/...` ou `dailymotion.com/embed/video/...`). Si un anime ne possède pas de bande-annonce intégrable, la modale affiche un message « Vidéo indisponible ».
- **Image de remplacement locale** : `src/assets/anime-fallback.jpg` est utilisée automatiquement lorsqu'une affiche est absente ou échoue au chargement.

## Mode hors ligne (JSON local)

Le fichier `src/data/animes-local.json` contient un jeu de 12 animes au même format que les données issues d'AniList (dont un exemple sans affiche et sans bande-annonce pour tester les états de repli).

- Dans la barre de navigation, le bouton **AniList / Hors ligne** permet de basculer instantanément vers les données JSON locales.
- En cas d'erreur réseau sur l'API AniList, un bloc d'erreur s'affiche au-dessus du catalogue avec un bouton **« Réessayer »** et un bouton **« Passer en mode hors ligne »**.

## Architecture des composants

Les données descendent via les props et les interactions remontent via des fonctions :

- `src/routes/index.tsx` : page Catalogue (recherche, filtres par genre, skeletons, erreur, états vides distincts).
- `src/routes/anime.$animeId.tsx` : page Fiche détaillée (visuel, synopsis, bouton favori, bouton de lecture).
- `src/routes/favoris.tsx` : page Favoris (compteur, état vide « Aucun favori », liste).
- `src/components/AnimeList.tsx` : grille réutilisable + `AnimeGridSkeleton`.
- `src/components/AnimeCard.tsx` : carte anime avec gestion du repli d'image local et bouton favori.
- `src/components/TrailerModal.tsx` : modale accessible (fermeture par touche Échap et retour automatique du focus).
- `src/context/FavoritesContext.tsx` : état partagé des favoris (persistance `localStorage` + notifications toast) et du mode de source de données.

## Passage généré par l'IA et amélioration apportée

- **Passage généré** : la validation des réponses GraphQL dans `src/lib/anilist.ts` utilise des schémas `zod` (`anilistListResponseParser`, `anilistDetailResponseParser`) pour transformer les données brutes d'AniList en objets `Anime` typés, tout en nettoyant les balises HTML du synopsis.
- **Amélioration apportée** : ajout d'une bascule explicite **AniList / Hors ligne** persistée en `localStorage` ainsi qu'une entrée locale volontairement dépourvue d'affiche et de bande-annonce (*Mushishi*) afin de pouvoir démontrer facilement l'image de remplacement locale et le message « Vidéo indisponible » lors de la démo.
