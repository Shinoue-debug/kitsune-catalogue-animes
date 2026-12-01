import type { ReactElement } from "react";
import { AnimeCard } from "@/components/AnimeCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Anime } from "@/types/anime";

interface AnimeListProps {
  animes: Array<Anime>;
  isFavorite: (id: number) => boolean;
  onToggleFavorite: (anime: Anime) => void;
}

export function AnimeList({ animes, isFavorite, onToggleFavorite }: AnimeListProps): ReactElement {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-5">
      {animes.map((anime) => (
        <AnimeCard
          key={anime.id}
          anime={anime}
          isFavorite={isFavorite(anime.id)}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}

const SKELETON_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function AnimeGridSkeleton(): ReactElement {
  return (
    <div
      role="status"
      aria-label="Chargement du catalogue d'animes"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-5"
    >
      {SKELETON_SLOTS.map((slot) => (
        <div
          key={slot}
          className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
        >
          <Skeleton className="aspect-[2/3] w-full rounded-none" />
          <div className="space-y-2.5 p-3.5">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/3" />
            <div className="flex gap-1.5 pt-1">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-4 w-14" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}