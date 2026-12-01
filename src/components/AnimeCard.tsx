import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import fallbackPoster from "@/assets/anime-fallback.jpg";
import type { Anime } from "@/types/anime";

interface AnimeCardProps {
  anime: Anime;
  isFavorite: boolean;
  onToggleFavorite: (anime: Anime) => void;
}

export function AnimeCard({ anime, isFavorite, onToggleFavorite }: AnimeCardProps): ReactElement {
  const [imageFailed, setImageFailed] = useState<boolean>(false);
  const imageSrc =
    !imageFailed && anime.coverImage.trim().length > 0 ? anime.coverImage : fallbackPoster;
  const primaryGenres = anime.genres.slice(0, 2);

  function handleFavoriteClick(): void {
    onToggleFavorite(anime);
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
        <Link
          to="/anime/$animeId"
          params={{ animeId: String(anime.id) }}
          aria-label={`Consulter la fiche de ${anime.title}`}
          className="block size-full"
        >
          <img
            src={imageSrc}
            alt={`Affiche de ${anime.title}`}
            loading="lazy"
            onError={() => {
              setImageFailed(true);
            }}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Retirer ${anime.title} des favoris`
              : `Ajouter ${anime.title} aux favoris`
          }
          className="absolute top-2.5 right-2.5 flex size-9 items-center justify-center rounded-full border border-border/80 bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:border-primary hover:bg-background"
        >
          <Heart
            className={isFavorite ? "size-4 fill-primary text-primary" : "size-4 text-foreground"}
            aria-hidden="true"
          />
        </button>

        {anime.averageScore === null ? null : (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-background/85 px-2 py-0.5 text-xs font-semibold text-foreground backdrop-blur-sm">
            <Star className="size-3 fill-chart-3 text-chart-3" aria-hidden="true" />
            {anime.averageScore}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
        <div>
          <Link
            to="/anime/$animeId"
            params={{ animeId: String(anime.id) }}
            className="line-clamp-2 font-display text-sm font-bold leading-snug text-card-foreground transition-colors hover:text-primary sm:text-base"
          >
            {anime.title}
          </Link>
          {anime.seasonYear === null ? null : (
            <p className="mt-1 text-xs text-muted-foreground">{anime.seasonYear}</p>
          )}
        </div>

        {primaryGenres.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5" aria-label="Genres">
            {primaryGenres.map((genre) => (
              <li
                key={genre}
                className="rounded-sm bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground"
              >
                {genre}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}