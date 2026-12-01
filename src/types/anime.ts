export interface AnimeTrailer {
  id: string;
  site: string;
}

export interface AnimeRecommendation {
  id: number;
  title: string;
  coverImage: string;
  averageScore: number | null;
}

export interface Anime {
  id: number;
  title: string;
  nativeTitle: string | null;
  coverImage: string;
  bannerImage: string | null;
  description: string;
  genres: Array<string>;
  episodes: number | null;
  seasonYear: number | null;
  averageScore: number | null;
  trailer: AnimeTrailer | null;
  studio: string | null;
  status: string | null;
  recommendations: Array<AnimeRecommendation>;
}

export type DataSourceMode = "online" | "offline";

export type AnimeSortOption = "POPULARITY_DESC" | "SCORE_DESC" | "TRENDING_DESC";