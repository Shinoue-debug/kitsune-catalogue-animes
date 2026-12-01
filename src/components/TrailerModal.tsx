import { ExternalLink, Play, VideoOff } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import fallbackPoster from "@/assets/anime-fallback.jpg";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getTrailerEmbedUrl,
  getTrailerThumbnailUrl,
  getTrailerWatchUrl,
} from "@/lib/anilist";
import type { AnimeTrailer } from "@/types/anime";

interface TrailerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  animeTitle: string;
  trailer: AnimeTrailer | null;
  posterImage: string;
}

export function TrailerModal({
  open,
  onOpenChange,
  animeTitle,
  trailer,
  posterImage,
}: TrailerModalProps): ReactElement {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [thumbnailFailed, setThumbnailFailed] = useState<boolean>(false);
  const embedUrl = getTrailerEmbedUrl(trailer);
  const thumbnailUrl = getTrailerThumbnailUrl(trailer);
  const watchUrl = getTrailerWatchUrl(trailer);
  const fallbackImage = posterImage.trim().length > 0 ? posterImage : fallbackPoster;

  function handleOpenChange(nextOpen: boolean): void {
    if (!nextOpen) {
      setIsPlaying(false);
      setThumbnailFailed(false);
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl border-border bg-card p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-3">
          <DialogTitle className="font-display text-lg text-card-foreground">
            Bande-annonce — {animeTitle}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Aperçu officiel. Sélectionnez l’image pour lancer la bande-annonce.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6">
          {embedUrl !== null && open ? (
            <>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-background">
                {isPlaying ? (
                  <iframe
                    src={embedUrl}
                    title={`Bande-annonce officielle de ${animeTitle}`}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="size-full border-0"
                  />
                ) : (
                  <>
                    <img
                      src={thumbnailFailed ? fallbackImage : (thumbnailUrl ?? fallbackImage)}
                      alt={`Aperçu de la bande-annonce de ${animeTitle}`}
                      onError={() => {
                        setThumbnailFailed(true);
                      }}
                      className="size-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-background/10" />
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlaying(true);
                      }}
                      aria-label={`Lire la bande-annonce de ${animeTitle}`}
                      className="absolute inset-0 flex items-center justify-center text-white"
                    >
                      <span className="flex size-16 items-center justify-center rounded-full bg-primary shadow-lg transition-transform hover:scale-110">
                        <Play className="size-7 fill-current" aria-hidden="true" />
                      </span>
                    </button>
                  </>
                )}
              </div>
              {watchUrl !== null && (
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Ouvrir la vidéo sur {trailer?.site.trim().toLowerCase() === "dailymotion" ? "Dailymotion" : "YouTube"}
                  <ExternalLink className="size-4" aria-hidden="true" />
                </a>
              )}
            </>
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface p-6 text-center">
              <VideoOff className="size-10 text-muted-foreground" aria-hidden="true" />
              <p className="font-display text-base font-semibold text-foreground">
                Vidéo indisponible
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                Aucune bande-annonce officielle intégrable n&apos;est disponible pour cet anime.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}