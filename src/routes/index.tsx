import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Loader2, RefreshCw, Search, SearchX, Tv, WifiOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";
import { AnimeGridSkeleton, AnimeList } from "@/components/AnimeList";
import { FeaturedBanner } from "@/components/FeaturedBanner";
import { useFavorites } from "@/context/FavoritesContext";
import { AVAILABLE_GENRES, fetchAnimeCatalog } from "@/lib/anilist";
import type { AnimeSortOption } from "@/types/anime";

const SORT_OPTIONS: ReadonlyArray<{ value: AnimeSortOption; label: string }> = [
  { value: "POPULARITY_DESC", label: "Populaires" },
  { value: "SCORE_DESC", label: "Mieux notés" },
  { value: "TRENDING_DESC", label: "Tendances" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Catalogue — Kitsune" },
      {
        name: "description",
        content:
          "Explorez le catalogue d'animes Kitsune, recherchez par titre ou par genre et ajoutez vos œuvres préférées en favoris.",
      },
      { property: "og:title", content: "Catalogue — Kitsune" },
      {
        property: "og:description",
        content:
          "Explorez le catalogue d'animes Kitsune, recherchez par titre ou par genre et ajoutez vos œuvres préférées en favoris.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CatalogPage,
});

function CatalogPage(): ReactElement {
  const { isFavorite, toggleFavorite, sourceMode, setSourceMode } = useFavorites();
  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [selectedSort, setSelectedSort] = useState<AnimeSortOption>("POPULARITY_DESC");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 300);
    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  const hasActiveFilters = debouncedSearch.trim().length > 0 || selectedGenre.length > 0;

  const { data, isPending, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["animes", sourceMode, debouncedSearch, selectedGenre, selectedSort],
    queryFn: () =>
      fetchAnimeCatalog({
        mode: sourceMode,
        search: debouncedSearch,
        genre: selectedGenre,
        sort: selectedSort,
      }),
    staleTime: 60_000,
    retry: 1,
  });

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    setSearchInput(event.target.value);
  }

  function handleResetFilters(): void {
    setSearchInput("");
    setDebouncedSearch("");
    setSelectedGenre("");
  }

  function handleRetry(): void {
    void refetch();
  }

  const animes = data ?? [];
  const featuredAnime = !hasActiveFilters && !isPending && !isError ? (animes[0] ?? null) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {featuredAnime === null ? null : (
        <FeaturedBanner
          anime={featuredAnime}
          isFavorite={isFavorite(featuredAnime.id)}
          onToggleFavorite={toggleFavorite}
        />
      )}

      <section aria-labelledby="catalog-heading" className="mb-8 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              {sourceMode === "offline" ? "Données JSON locales" : "Métadonnées AniList"}
            </p>
            <h1
              id="catalog-heading"
              className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl"
            >
              Catalogue d&apos;animes
            </h1>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {isFetching && !isPending ? (
              <span className="inline-flex items-center gap-1.5 text-primary" role="status">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Mise à jour…
              </span>
            ) : null}
            {!isPending && !isError ? (
              <span>
                {animes.length} {animes.length > 1 ? "titres" : "titre"}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={handleSearchChange}
                placeholder="Rechercher un anime (ex. Naruto, Frieren)…"
                aria-label="Rechercher un anime par titre"
                className="h-11 w-full rounded-lg border border-input bg-surface pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary"
              />
              {searchInput.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                  }}
                  aria-label="Effacer la recherche"
                  className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div role="group" aria-label="Trier le catalogue" className="flex flex-wrap gap-1.5">
              {SORT_OPTIONS.map((option) => {
                const active = selectedSort === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setSelectedSort(option.value);
                    }}
                    aria-pressed={active}
                    className={
                      active
                        ? "rounded-lg bg-secondary px-3.5 py-2 text-xs font-semibold text-foreground ring-1 ring-primary/60 transition-colors"
                        : "rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div role="group" aria-label="Filtrer par genre" className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedGenre("");
              }}
              aria-pressed={selectedGenre.length === 0}
              className={
                selectedGenre.length === 0
                  ? "rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors"
                  : "rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              }
            >
              Tous les genres
            </button>
            {AVAILABLE_GENRES.map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => {
                    setSelectedGenre(active ? "" : genre);
                  }}
                  aria-pressed={active}
                  className={
                    active
                      ? "rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors"
                      : "rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                  }
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {isPending ? (
        <AnimeGridSkeleton />
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-4 rounded-xl border border-destructive/40 bg-card px-6 py-12 text-center"
        >
          <AlertCircle className="size-10 text-destructive" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">
              Impossible de charger le catalogue
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "Une erreur réseau est survenue lors de la récupération des animes."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRetry}
              disabled={isFetching}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
            >
              {isFetching ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="size-4" aria-hidden="true" />
              )}
              Réessayer
            </button>
            {sourceMode === "online" ? (
              <button
                type="button"
                onClick={() => {
                  setSourceMode("offline");
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/50"
              >
                <WifiOff className="size-4" aria-hidden="true" />
                Passer en mode hors ligne
              </button>
            ) : null}
          </div>
        </div>
      ) : animes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          {hasActiveFilters ? (
            <>
              <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-foreground">Aucun résultat</h2>
                <p className="max-w-md text-sm text-muted-foreground">
                  Aucun anime ne correspond à votre recherche ou au genre sélectionné.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Effacer les filtres
              </button>
            </>
          ) : (
            <>
              <Tv className="size-10 text-muted-foreground" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-foreground">
                  Aucun anime disponible
                </h2>
                <p className="max-w-md text-sm text-muted-foreground">
                  Le catalogue est vide pour le moment. Réessayez dans quelques instants.
                </p>
              </div>
            </>
          )}
        </div>
      ) : (
        <AnimeList animes={animes} isFavorite={isFavorite} onToggleFavorite={toggleFavorite} />
      )}
    </div>
  );
}
