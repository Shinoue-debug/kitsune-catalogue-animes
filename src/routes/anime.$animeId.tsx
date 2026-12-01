import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Film,
  Heart,
  Loader2,
  Play,
  Radio,
  RefreshCw,
  Star,
} from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import fallbackPoster from "@/assets/anime-fallback.jpg";
import { TrailerModal } from "@/components/TrailerModal";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites } from "@/context/FavoritesContext";
import { fetchAnimeById, formatAnimeStatus } from "@/lib/anilist";

export const Route = createFileRoute("/anime/$animeId")({
  head: () => ({
    meta: [
      { title: "Fiche anime — Kitsune" },
      {
        name: "description",
        content:
          "Consultez le synopsis, les genres et la bande-annonce officielle de l'anime sélectionné sur Kitsune.",
      },
      { property: "og:title", content: "Fiche anime — Kitsune" },
      {
        property: "og:description",
        content:
          "Consultez le synopsis, les genres et la bande-annonce officielle de l'anime sélectionné sur Kitsune.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnimeDetailPage,
});

function AnimeDetailPage(): ReactElement {
  const { animeId } = Route.useParams();
  const numericId = Number(animeId);
  const isValidId = Number.isInteger(numericId) && numericId > 0;
  const { isFavorite, toggleFavorite, sourceMode } = useFavorites();
  const [trailerOpen, setTrailerOpen] = useState<boolean>(false);
  const [imageFailed, setImageFailed] = useState<boolean>(false);

  const { data, isPending, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["anime", numericId, sourceMode],
    queryFn: () => fetchAnimeById(numericId, sourceMode),
    enabled: isValidId,
    staleTime: 60_000,
    retry: 1,
  });

  if (!isValidId) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-foreground">Identifiant invalide</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cet anime n&apos;existe pas dans le catalogue.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Retour au catalogue
        </Link>
      </div>

      {isPending ? (
        <div
          role="status"
          aria-label="Chargement de la fiche anime"
          className="grid gap-8 md:grid-cols-[280px_1fr]"
        >
          <Skeleton className="aspect-[2/3] w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-32 w-full" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-11 w-48" />
              <Skeleton className="h-11 w-44" />
            </div>
          </div>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-xl border border-destructive/40 bg-card p-10 text-center"
        >
          <AlertCircle className="size-10 text-destructive" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-foreground">
            Impossible de charger la fiche
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Une erreur réseau est survenue."}
          </p>
          <button
            type="button"
            onClick={() => {
              void refetch();
            }}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {isFetching ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-4" aria-hidden="true" />
            )}
            Réessayer
          </button>
        </div>
      ) : data === null || data === undefined ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <h1 className="font-display text-xl font-bold text-foreground">Anime introuvable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Aucune fiche n&apos;a été trouvée pour cet identifiant.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Retour au catalogue
          </Link>
        </div>
      ) : (
        <>
          {data.bannerImage === null ? null : (
            <div className="relative mb-8 h-44 overflow-hidden rounded-2xl border border-border bg-surface sm:h-56">
              <img
                src={data.bannerImage}
                alt=""
                aria-hidden="true"
                className="size-full object-cover object-center opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
            </div>
          )}

          <article className="grid items-start gap-8 md:grid-cols-[280px_1fr]">
            <div className="overflow-hidden rounded-xl border border-border bg-muted shadow-[var(--shadow-poster)]">
              <img
                src={!imageFailed && data.coverImage.trim().length > 0 ? data.coverImage : fallbackPoster}
                alt={`Affiche de ${data.title}`}
                onError={() => {
                  setImageFailed(true);
                }}
                className="aspect-[2/3] w-full object-cover"
              />
            </div>

            <div className="flex flex-col gap-5">
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                  {data.title}
                </h1>
                {data.nativeTitle === null ? null : (
                  <p className="mt-1 text-sm text-muted-foreground">{data.nativeTitle}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {data.seasonYear === null ? null : (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-4 text-primary" aria-hidden="true" />
                    {data.seasonYear}
                  </span>
                )}
                {data.episodes === null ? null : (
                  <span className="inline-flex items-center gap-1.5">
                    <Film className="size-4 text-primary" aria-hidden="true" />
                    {data.episodes} {data.episodes > 1 ? "épisodes" : "épisode"}
                  </span>
                )}
                {data.averageScore === null ? null : (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                    <Star className="size-4 fill-chart-3 text-chart-3" aria-hidden="true" />
                    {data.averageScore}%
                  </span>
                )}
                {data.studio === null ? null : (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="size-4 text-primary" aria-hidden="true" />
                    {data.studio}
                  </span>
                )}
                {formatAnimeStatus(data.status) === null ? null : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-foreground">
                    <Radio className="size-3 text-chart-2" aria-hidden="true" />
                    {formatAnimeStatus(data.status)}
                  </span>
                )}
              </div>

              {data.genres.length > 0 ? (
                <ul className="flex flex-wrap gap-2" aria-label="Genres">
                  {data.genres.map((genre) => (
                    <li
                      key={genre}
                      className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {genre}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="space-y-2">
                <h2 className="font-display text-sm font-bold tracking-wider text-muted-foreground uppercase">
                  Synopsis
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90 sm:text-base">
                  {data.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setTrailerOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Play className="size-4 fill-current" aria-hidden="true" />
                  Voir la bande-annonce
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleFavorite(data);
                  }}
                  aria-pressed={isFavorite(data.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/60 hover:bg-surface-elevated"
                >
                  <Heart
                    className={
                      isFavorite(data.id)
                        ? "size-4 fill-primary text-primary"
                        : "size-4 text-foreground"
                    }
                    aria-hidden="true"
                  />
                  {isFavorite(data.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                </button>
              </div>
            </div>
          </article>

          {data.recommendations.length > 0 ? (
            <section aria-labelledby="recommendations-heading" className="mt-12 space-y-4">
              <h2
                id="recommendations-heading"
                className="font-display text-xl font-bold tracking-tight text-foreground"
              >
                Animes recommandés
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {data.recommendations.map((rec) => (
                  <Link
                    key={rec.id}
                    to="/anime/$animeId"
                    params={{ animeId: String(rec.id) }}
                    className="group overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/45"
                  >
                    <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
                      <img
                        src={rec.coverImage.trim().length > 0 ? rec.coverImage : fallbackPoster}
                        alt={`Affiche de ${rec.title}`}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {rec.averageScore === null ? null : (
                        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-background/85 px-2 py-0.5 text-xs font-semibold text-foreground">
                          <Star className="size-3 fill-chart-3 text-chart-3" aria-hidden="true" />
                          {rec.averageScore}%
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 p-3 font-display text-xs font-bold text-card-foreground group-hover:text-primary sm:text-sm">
                      {rec.title}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <TrailerModal
            open={trailerOpen}
            onOpenChange={setTrailerOpen}
            animeTitle={data.title}
            trailer={data.trailer}
            posterImage={
              data.bannerImage !== null && data.bannerImage.trim().length > 0
                ? data.bannerImage
                : data.coverImage
            }
          />
        </>
      )}
    </div>
  );
}