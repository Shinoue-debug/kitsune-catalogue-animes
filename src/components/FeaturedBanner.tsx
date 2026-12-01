import { Link } from "@tanstack/react-router";
import { Heart, Info, Play, Star } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import fallbackPoster from "@/assets/anime-fallback.jpg";
import { TrailerModal } from "@/components/TrailerModal";
import { formatAnimeStatus } from "@/lib/anilist";
import type { Anime } from "@/types/anime";

interface FeaturedBannerProps {
  anime: Anime;
  isFavorite: boolean;
  onToggleFavorite: (anime: Anime) => void;
}

export function FeaturedBanner({
  anime,
  isFavorite,
  onToggleFavorite,
}: FeaturedBannerProps): ReactElement {
  const [trailerOpen, setTrailerOpen] = useState<boolean>(false);
  const [bgFailed, setBgFailed] = useState<boolean>(false);

  const preferredBg =
    anime.bannerImage !== null && anime.bannerImage.trim().length > 0
      ? anime.bannerImage
      : anime.coverImage;
  const bgSrc = !bgFailed && preferredBg.trim().length > 0 ? preferredBg : fallbackPoster;
  const statusLabel = formatAnimeStatus(anime.status);

  return (
    <>
      <section
        aria-label={`À la une : ${anime.title}`}
        className="relative mb-10 overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-poster)]"
      >
        <img
          src={bgSrc}
          alt=""
          aria-hidden="true"
          onError={() => {
            setBgFailed(true);
          }}
          className="absolute inset-0 size-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/20" />

        <div className="relative flex flex-col justify-end gap-4 px-6 py-10 sm:px-10 sm:py-14 lg:max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="rounded-full bg-primary px-3 py-1 tracking-wider text-primary-foreground uppercase">
              À la une
            </span>
            {anime.averageScore === null ? null : (
              <span className="inline-flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-1 text-foreground">
                <Star className="size-3.5 fill-chart-3 text-chart-3" aria-hidden="true" />
                {anime.averageScore}%
              </span>
            )}
            {anime.studio === null ? null : (
              <span className="rounded-full bg-background/80 px-2.5 py-1 text-muted-foreground">
                {anime.studio}
              </span>
            )}
            {statusLabel === null ? null : (
              <span className="rounded-full bg-background/80 px-2.5 py-1 text-muted-foreground">
                {statusLabel}
              </span>
            )}
          </div>

          <h2 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {anime.title}
          </h2>

          <p className="line-clamp-3 text-sm leading-relaxed text-foreground/85 sm:text-base">
            {anime.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setTrailerOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              Bande-annonce
            </button>

            <Link
              to="/anime/$animeId"
              params={{ animeId: String(anime.id) }}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/80 px-4 py-2.5 text-sm font-semibold text-foreground backdrop-blur-sm transition-colors hover:border-primary/60 hover:bg-surface"
            >
              <Info className="size-4" aria-hidden="true" />
              Voir la fiche
            </Link>

            <button
              type="button"
              onClick={() => {
                onToggleFavorite(anime);
              }}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Retirer ${anime.title} des favoris`
                  : `Ajouter ${anime.title} aux favoris`
              }
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/80 px-4 py-2.5 text-sm font-semibold text-foreground backdrop-blur-sm transition-colors hover:border-primary/60 hover:bg-surface"
            >
              <Heart
                className={
                  isFavorite ? "size-4 fill-primary text-primary" : "size-4 text-foreground"
                }
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{isFavorite ? "Dans vos favoris" : "Favori"}</span>
            </button>
          </div>
        </div>
      </section>

      <TrailerModal
        open={trailerOpen}
        onOpenChange={setTrailerOpen}
        animeTitle={anime.title}
        trailer={anime.trailer}
        posterImage={preferredBg}
      />
    </>
  );
}