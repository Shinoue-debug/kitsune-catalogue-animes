import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { toast } from "sonner";
import { z } from "zod";
import type { Anime, DataSourceMode } from "@/types/anime";

const FAVORITES_STORAGE_KEY = "kitsune_favorites_v1";
const MODE_STORAGE_KEY = "kitsune_source_mode_v1";

const storedAnimeParser = z.object({
  id: z.number(),
  title: z.string(),
  nativeTitle: z.string().nullable(),
  coverImage: z.string(),
  bannerImage: z.string().nullable(),
  description: z.string(),
  genres: z.array(z.string()),
  episodes: z.number().nullable(),
  seasonYear: z.number().nullable(),
  averageScore: z.number().nullable(),
  trailer: z
    .object({
      id: z.string(),
      site: z.string(),
    })
    .nullable(),
  studio: z.string().nullable().default(null),
  status: z.string().nullable().default(null),
  recommendations: z
    .array(
      z.object({
        id: z.number(),
        title: z.string(),
        coverImage: z.string(),
        averageScore: z.number().nullable(),
      }),
    )
    .default([]),
});

const storedFavoritesParser = z.array(storedAnimeParser);

interface FavoritesContextValue {
  favorites: Array<Anime>;
  favoriteCount: number;
  isFavorite: (id: number) => boolean;
  toggleFavorite: (anime: Anime) => void;
  removeFavorite: (id: number, title: string) => void;
  sourceMode: DataSourceMode;
  setSourceMode: (mode: DataSourceMode) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readStoredFavorites(): Array<Anime> {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = storedFavoritesParser.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return [];
    }
    return parsed.data;
  } catch {
    return [];
  }
}

function readStoredMode(): DataSourceMode {
  try {
    const raw = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (raw === "offline" || raw === "online") {
      return raw;
    }
    return "online";
  } catch {
    return "online";
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }): ReactElement {
  const [favorites, setFavorites] = useState<Array<Anime>>([]);
  const [sourceMode, setSourceModeState] = useState<DataSourceMode>("online");
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    setFavorites(readStoredFavorites());
    setSourceModeState(readStoredMode());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites, hydrated]);

  const setSourceMode = useCallback((mode: DataSourceMode) => {
    setSourceModeState(mode);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
    toast.info(
      mode === "offline"
        ? "Mode hors ligne activé (données JSON locales)"
        : "Connexion à l'API AniList activée",
    );
  }, []);

  const isFavorite = useCallback(
    (id: number): boolean => favorites.some((item) => item.id === id),
    [favorites],
  );

  const toggleFavorite = useCallback((anime: Anime) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === anime.id);
      if (exists) {
        toast.success(`« ${anime.title} » retiré des favoris`);
        return prev.filter((item) => item.id !== anime.id);
      }
      toast.success(`« ${anime.title} » ajouté aux favoris`);
      return [anime, ...prev];
    });
  }, []);

  const removeFavorite = useCallback((id: number, title: string) => {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
    toast.success(`« ${title} » retiré des favoris`);
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      favoriteCount: favorites.length,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      sourceMode,
      setSourceMode,
    }),
    [favorites, isFavorite, toggleFavorite, removeFavorite, sourceMode, setSourceMode],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (ctx === null) {
    throw new Error("useFavorites doit être utilisé dans un FavoritesProvider.");
  }
  return ctx;
}