import { z } from "zod";
import localAnimesRaw from "@/data/animes-local.json";
import type { Anime, AnimeRecommendation, AnimeSortOption, DataSourceMode } from "@/types/anime";

const ANILIST_ENDPOINT = "https://graphql.anilist.co";

export const AVAILABLE_GENRES: ReadonlyArray<string> = [
  "Action",
  "Adventure",
  "Drama",
  "Fantasy",
  "Mystery",
  "Sci-Fi",
  "Slice of Life",
  "Supernatural",
];

const trailerParser = z
  .object({
    id: z.string().min(1),
    site: z.string().min(1),
  })
  .nullable()
  .optional();

const studioNodeParser = z.object({
  name: z.string(),
});

const recommendationNodeParser = z.object({
  mediaRecommendation: z
    .object({
      id: z.number(),
      title: z.object({
        romaji: z.string().nullable().optional(),
        english: z.string().nullable().optional(),
        native: z.string().nullable().optional(),
      }),
      coverImage: z
        .object({
          large: z.string().nullable().optional(),
        })
        .nullable()
        .optional(),
      averageScore: z.number().nullable().optional(),
    })
    .nullable()
    .optional(),
});

const anilistMediaParser = z.object({
  id: z.number(),
  title: z.object({
    romaji: z.string().nullable().optional(),
    english: z.string().nullable().optional(),
    native: z.string().nullable().optional(),
  }),
  coverImage: z
    .object({
      extraLarge: z.string().nullable().optional(),
      large: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  bannerImage: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  genres: z.array(z.string()).nullable().optional(),
  episodes: z.number().nullable().optional(),
  seasonYear: z.number().nullable().optional(),
  averageScore: z.number().nullable().optional(),
  trailer: trailerParser,
  status: z.string().nullable().optional(),
  studios: z
    .object({
      nodes: z.array(studioNodeParser).nullable().optional(),
    })
    .nullable()
    .optional(),
  recommendations: z
    .object({
      nodes: z.array(recommendationNodeParser).nullable().optional(),
    })
    .nullable()
    .optional(),
});

const anilistListResponseParser = z.object({
  data: z.object({
    Page: z.object({
      media: z.array(anilistMediaParser),
    }),
  }),
});

const anilistDetailResponseParser = z.object({
  data: z.object({
    Media: anilistMediaParser.nullable(),
  }),
});

const localAnimeParser = z.object({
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
  studio: z.string().nullable().optional(),
  status: z.string().nullable().optional(),
});

const localAnimesListParser = z.array(localAnimeParser);

function cleanSynopsis(raw: string | null | undefined): string {
  if (raw === null || raw === undefined || raw.trim().length === 0) {
    return "Aucun synopsis disponible pour cet anime.";
  }
  return raw
    .replaceAll(/<br\s*\/?>/giu, "\n")
    .replaceAll(/<[^>]+>/gu, "")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'")
    .replaceAll("&amp;", "&")
    .trim();
}

type AniListMedia = z.infer<typeof anilistMediaParser>;

function mapAniListMedia(media: AniListMedia): Anime {
  const preferredTitle =
    media.title.english ?? media.title.romaji ?? media.title.native ?? "Titre inconnu";
  const cover = media.coverImage?.extraLarge ?? media.coverImage?.large ?? "";
  const trailer =
    media.trailer !== null && media.trailer !== undefined
      ? { id: media.trailer.id, site: media.trailer.site }
      : null;
  const studio = media.studios?.nodes?.[0]?.name ?? null;
  const rawRecs = media.recommendations?.nodes ?? [];
  const recommendations: Array<AnimeRecommendation> = [];
  for (const node of rawRecs) {
    const rec = node.mediaRecommendation;
    if (rec !== null && rec !== undefined) {
      recommendations.push({
        id: rec.id,
        title: rec.title.english ?? rec.title.romaji ?? rec.title.native ?? "Titre inconnu",
        coverImage: rec.coverImage?.large ?? "",
        averageScore: rec.averageScore ?? null,
      });
    }
  }

  return {
    id: media.id,
    title: preferredTitle,
    nativeTitle: media.title.native ?? null,
    coverImage: cover,
    bannerImage: media.bannerImage ?? null,
    description: cleanSynopsis(media.description),
    genres: media.genres ?? [],
    episodes: media.episodes ?? null,
    seasonYear: media.seasonYear ?? null,
    averageScore: media.averageScore ?? null,
    trailer,
    studio,
    status: media.status ?? null,
    recommendations,
  };
}

export function getLocalAnimes(): Array<Anime> {
  const parsed = localAnimesListParser.parse(localAnimesRaw);
  return parsed.map((item) => {
    const related = parsed
      .filter(
        (candidate) =>
          candidate.id !== item.id &&
          candidate.genres.some((genre) => item.genres.includes(genre)),
      )
      .slice(0, 4)
      .map((candidate) => ({
        id: candidate.id,
        title: candidate.title,
        coverImage: candidate.coverImage,
        averageScore: candidate.averageScore,
      }));
    return {
      id: item.id,
      title: item.title,
      nativeTitle: item.nativeTitle,
      coverImage: item.coverImage,
      bannerImage: item.bannerImage,
      description: item.description,
      genres: item.genres,
      episodes: item.episodes,
      seasonYear: item.seasonYear,
      averageScore: item.averageScore,
      trailer: item.trailer,
      studio: item.studio ?? null,
      status: item.status ?? null,
      recommendations: related,
    };
  });
}

export function filterAnimes(
  animes: Array<Anime>,
  search: string,
  genre: string,
  sort: AnimeSortOption = "POPULARITY_DESC",
): Array<Anime> {
  const normalizedQuery = search.trim().toLowerCase();
  const filtered = animes.filter((anime) => {
    const matchesGenre = genre.length === 0 || anime.genres.includes(genre);
    if (!matchesGenre) {
      return false;
    }
    if (normalizedQuery.length === 0) {
      return true;
    }
    const inTitle = anime.title.toLowerCase().includes(normalizedQuery);
    const inNative =
      anime.nativeTitle !== null && anime.nativeTitle.toLowerCase().includes(normalizedQuery);
    return inTitle || inNative;
  });

  if (sort === "SCORE_DESC") {
    return filtered.toSorted((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0));
  }
  if (sort === "TRENDING_DESC") {
    return filtered.toSorted((a, b) => (b.seasonYear ?? 0) - (a.seasonYear ?? 0));
  }
  return filtered;
}

export function formatAnimeStatus(status: string | null): string | null {
  if (status === "FINISHED") {
    return "Terminé";
  }
  if (status === "RELEASING") {
    return "En cours";
  }
  if (status === "NOT_YET_RELEASED") {
    return "À venir";
  }
  if (status === "HIATUS") {
    return "En pause";
  }
  return null;
}

const CATALOG_QUERY = `
  query ($search: String, $genre: String, $sort: [MediaSort]) {
    Page(page: 1, perPage: 24) {
      media(type: ANIME, sort: $sort, isAdult: false, search: $search, genre: $genre) {
        id
        title { romaji english native }
        coverImage { extraLarge large }
        bannerImage
        description(asHtml: false)
        genres
        episodes
        seasonYear
        averageScore
        trailer { id site }
        status
        studios(isMain: true) { nodes { name } }
      }
    }
  }
`;

const DETAIL_QUERY = `
  query ($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title { romaji english native }
      coverImage { extraLarge large }
      bannerImage
      description(asHtml: false)
      genres
      episodes
      seasonYear
      averageScore
      trailer { id site }
      status
      studios(isMain: true) { nodes { name } }
      recommendations(page: 1, perPage: 6, sort: RATING_DESC) {
        nodes {
          mediaRecommendation {
            id
            title { romaji english native }
            coverImage { large }
            averageScore
          }
        }
      }
    }
  }
`;

interface CatalogQueryVariables {
  sort: Array<AnimeSortOption>;
  search?: string;
  genre?: string;
}

export async function fetchAnimeCatalog(params: {
  mode: DataSourceMode;
  search: string;
  genre: string;
  sort: AnimeSortOption;
}): Promise<Array<Anime>> {
  if (params.mode === "offline") {
    return filterAnimes(getLocalAnimes(), params.search, params.genre, params.sort);
  }

  const variables: CatalogQueryVariables = {
    sort: [params.sort],
  };
  if (params.search.trim().length > 0) {
    variables.search = params.search.trim();
  }
  if (params.genre.length > 0) {
    variables.genre = params.genre;
  }

  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query: CATALOG_QUERY, variables }),
  });

  if (!response.ok) {
    throw new Error(`L'API AniList a répondu avec le statut ${String(response.status)}.`);
  }

  const json: unknown = await response.json();
  const parsed = anilistListResponseParser.parse(json);
  const results = parsed.data.Page.media.map(mapAniListMedia);

  if (
    params.search.trim().length === 0 &&
    params.genre.length === 0 &&
    params.sort === "POPULARITY_DESC"
  ) {
    const narutoLocal = getLocalAnimes().find((item) => item.id === 20);
    const hasNaruto = results.some((item) => item.id === 20);
    if (narutoLocal !== undefined && !hasNaruto) {
      return [narutoLocal, ...results];
    }
  }

  return results;
}

export async function fetchAnimeById(id: number, mode: DataSourceMode): Promise<Anime | null> {
  const localMatch = getLocalAnimes().find((item) => item.id === id) ?? null;
  if (mode === "offline") {
    return localMatch;
  }

  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query: DETAIL_QUERY, variables: { id } }),
  });

  if (!response.ok) {
    if (localMatch !== null) {
      return localMatch;
    }
    throw new Error(`Impossible de charger la fiche (statut ${String(response.status)}).`);
  }

  const json: unknown = await response.json();
  const parsed = anilistDetailResponseParser.parse(json);
  if (parsed.data.Media === null) {
    return localMatch;
  }
  return mapAniListMedia(parsed.data.Media);
}

export function getTrailerEmbedUrl(trailer: Anime["trailer"]): string | null {
  if (trailer === null) {
    return null;
  }
  const id = trailer.id.trim();
  if (id.length === 0) {
    return null;
  }
  const site = trailer.site.trim().toLowerCase();
  if (site === "youtube") {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
  }
  if (site === "dailymotion") {
    return `https://www.dailymotion.com/embed/video/${encodeURIComponent(id)}`;
  }
  return null;
}

export function getTrailerThumbnailUrl(trailer: Anime["trailer"]): string | null {
  if (trailer === null || trailer.site.trim().toLowerCase() !== "youtube") {
    return null;
  }
  const id = trailer.id.trim();
  if (id.length === 0) {
    return null;
  }
  return `https://img.youtube.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}

export function getTrailerWatchUrl(trailer: Anime["trailer"]): string | null {
  if (trailer === null) {
    return null;
  }
  const id = trailer.id.trim();
  if (id.length === 0) {
    return null;
  }
  const site = trailer.site.trim().toLowerCase();
  if (site === "youtube") {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
  }
  if (site === "dailymotion") {
    return `https://www.dailymotion.com/video/${encodeURIComponent(id)}`;
  }
  return null;
}