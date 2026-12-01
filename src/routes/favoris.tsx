import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import type { ReactElement } from "react";
import { AnimeList } from "@/components/AnimeList";
import { useFavorites } from "@/context/FavoritesContext";

export const Route = createFileRoute("/favoris")({
  head: () => ({
    meta: [
      { title: "Mes favoris — Kitsune" },
      {
        name: "description",
        content: "Retrouvez tous les animes enregistrés dans vos favoris sur Kitsune.",
      },
      { property: "og:title", content: "Mes favoris — Kitsune" },
      {
        property: "og:description",
        content: "Retrouvez tous les animes enregistrés dans vos favoris sur Kitsune.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage(): ReactElement {
  const { favorites, favoriteCount, isFavorite, toggleFavorite } = useFavorites();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section aria-labelledby="favorites-heading" className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">
            Collection personnelle
          </p>
          <h1
            id="favorites-heading"
            className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl"
          >
            Mes favoris
          </h1>
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          {favoriteCount} {favoriteCount > 1 ? "animes enregistrés" : "anime enregistré"}
        </p>
      </section>

      {favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Heart className="size-10 text-muted-foreground" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">Aucun favori</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Vous n&apos;avez pas encore ajouté d&apos;anime à vos favoris. Parcourez le catalogue
              et cliquez sur le cœur pour en enregistrer.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Découvrir le catalogue
          </Link>
        </div>
      ) : (
        <AnimeList animes={favorites} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />
      )}
    </div>
  );
}