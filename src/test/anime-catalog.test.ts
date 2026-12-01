import { describe, expect, it } from "vitest";
import {
  filterAnimes,
  getLocalAnimes,
  getTrailerEmbedUrl,
  getTrailerThumbnailUrl,
  getTrailerWatchUrl,
} from "@/lib/anilist";

describe("Catalogue local et filtrage d'animes", () => {
  it("charge le jeu JSON local au format attendu", () => {
    const animes = getLocalAnimes();
    expect(animes.length).toBeGreaterThanOrEqual(10);
    expect(animes.some((anime) => anime.title === "Naruto")).toBe(true);
    expect(animes.some((anime) => anime.title === "Naruto: Shippuden")).toBe(true);
  });

  it("filtre par titre et par genre", () => {
    const animes = getLocalAnimes();
    const byTitle = filterAnimes(animes, "naruto", "");
    expect(byTitle.length).toBeGreaterThanOrEqual(2);
    expect(byTitle[0]?.id).toBe(20);

    const byGenre = filterAnimes(animes, "", "Sci-Fi");
    expect(byGenre.length).toBeGreaterThanOrEqual(2);
    expect(byGenre.every((anime) => anime.genres.includes("Sci-Fi"))).toBe(true);

    const sortedByScore = filterAnimes(animes, "", "", "SCORE_DESC");
    expect((sortedByScore[0]?.averageScore ?? 0) >= (sortedByScore[1]?.averageScore ?? 0)).toBe(
      true,
    );

    const noMatch = filterAnimes(animes, "titre-inexistant-xyz", "Action");
    expect(noMatch).toHaveLength(0);
  });

  it("construit l'URL intégrée uniquement pour les sources autorisées", () => {
    expect(getTrailerEmbedUrl({ id: "Iwr1aLEDpe4", site: "youtube" })).toContain(
      "youtube-nocookie.com/embed/Iwr1aLEDpe4",
    );
    expect(getTrailerEmbedUrl({ id: "x123", site: "dailymotion" })).toContain(
      "dailymotion.com/embed/video/x123",
    );
    expect(getTrailerEmbedUrl(null)).toBeNull();
    expect(getTrailerEmbedUrl({ id: "abc", site: "autre" })).toBeNull();
  });

  it("nettoie les espaces autour des métadonnées de bande-annonce", () => {
    expect(getTrailerEmbedUrl({ id: "LHtdKWJdif4\t", site: "youtube " })).toBe(
      "https://www.youtube-nocookie.com/embed/LHtdKWJdif4?autoplay=1&rel=0",
    );
    expect(getTrailerEmbedUrl({ id: " \t ", site: "youtube" })).toBeNull();
  });

  it("crée les liens de miniature et de visionnage avec l'identifiant nettoyé", () => {
    const trailer = { id: "LHtdKWJdif4\t", site: "youtube " };
    expect(getTrailerThumbnailUrl(trailer)).toBe(
      "https://img.youtube.com/vi/LHtdKWJdif4/hqdefault.jpg",
    );
    expect(getTrailerWatchUrl(trailer)).toBe("https://www.youtube.com/watch?v=LHtdKWJdif4");
    expect(getTrailerThumbnailUrl({ id: "x123", site: "dailymotion" })).toBeNull();
    expect(getTrailerWatchUrl({ id: "x123", site: "dailymotion" })).toBe(
      "https://www.dailymotion.com/video/x123",
    );
  });
});