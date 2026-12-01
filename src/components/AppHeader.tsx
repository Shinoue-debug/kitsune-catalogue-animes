import { Link } from "@tanstack/react-router";
import { Film, Heart, Wifi, WifiOff } from "lucide-react";
import type { ReactElement } from "react";
import { useFavorites } from "@/context/FavoritesContext";

export function AppHeader(): ReactElement {
  const { favoriteCount, sourceMode, setSourceMode } = useFavorites();

  function handleToggleSource(): void {
    setSourceMode(sourceMode === "online" ? "offline" : "online");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2 text-base font-extrabold tracking-tight text-foreground transition-colors hover:text-primary sm:gap-2.5 sm:text-lg"
        >
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground sm:size-8">
            <Film className="size-4" aria-hidden="true" />
          </span>
          <span className="font-display">Kitsune</span>
        </Link>

        <nav aria-label="Navigation principale" className="flex items-center gap-1 sm:gap-3">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            activeProps={{ className: "bg-secondary text-foreground" }}
            className="rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground sm:px-3 sm:py-2 sm:text-sm"
          >
            Catalogue
          </Link>

          <Link
            to="/favoris"
            activeProps={{ className: "bg-secondary text-foreground" }}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground sm:gap-2 sm:px-3 sm:py-2 sm:text-sm"
          >
            <Heart className="size-3.5 text-primary sm:size-4" aria-hidden="true" />
            <span>Favoris</span>
            <span
              aria-label={`${String(favoriteCount)} favoris`}
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground"
            >
              {favoriteCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={handleToggleSource}
            aria-pressed={sourceMode === "offline"}
            title={
              sourceMode === "offline"
                ? "Passer en mode en ligne (API AniList)"
                : "Passer en mode hors ligne (JSON local)"
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground sm:px-2.5 sm:py-2"
          >
            {sourceMode === "offline" ? (
              <>
                <WifiOff className="size-3.5 text-primary" aria-hidden="true" />
                <span className="hidden sm:inline">Hors ligne</span>
              </>
            ) : (
              <>
                <Wifi className="size-3.5 text-chart-2" aria-hidden="true" />
                <span className="hidden sm:inline">AniList</span>
              </>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}