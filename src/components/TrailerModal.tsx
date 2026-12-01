import { VideoOff } from "lucide-react";
import type { ReactElement } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTrailerEmbedUrl } from "@/lib/anilist";
import type { AnimeTrailer } from "@/types/anime";

interface TrailerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  animeTitle: string;
  trailer: AnimeTrailer | null;
}

export function TrailerModal({
  open,
  onOpenChange,
  animeTitle,
  trailer,
}: TrailerModalProps): ReactElement {
  const embedUrl = getTrailerEmbedUrl(trailer);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl border-border bg-card p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-3">
          <DialogTitle className="font-display text-lg text-card-foreground">
            Bande-annonce — {animeTitle}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Aperçu vidéo officiel intégré. Appuyez sur Échap pour fermer.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6">
          {embedUrl !== null && open ? (
            <div className="aspect-video w-full overflow-hidden rounded-lg border border-border bg-background">
              <iframe
                src={embedUrl}
                title={`Bande-annonce officielle de ${animeTitle}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="size-full border-0"
              />
            </div>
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