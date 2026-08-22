import { useEffect, useState, useCallback } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import StorageImage from "@/components/StorageImage";
import { cn } from "@/lib/utils";

interface Props {
  images: string[];
  bucketHint?: string;
  className?: string;
}

/**
 * Twitter/X-style image gallery for 1–10 images.
 * - 1: full width, natural aspect ratio
 * - 2: side-by-side
 * - 3: one tall + two stacked
 * - 4: 2x2
 * - 5–10: responsive mosaic with "+N" overlay on the last tile
 * Click any tile to open a lightbox with keyboard (←/→/Esc) navigation.
 */
const ImageGallery = ({ images, bucketHint, className }: Props) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const count = images.length;

  const close = useCallback(() => setOpenIndex(null), []);
  const next = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i + 1) % count)),
    [count],
  );
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? null : (i - 1 + count) % count)),
    [count],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openIndex, close, next, prev]);

  if (count === 0) return null;

  // Tile wrapper — fixed height variants so multi-image grids look tidy,
  // but the single-image case preserves the natural aspect ratio.
  const Tile = ({ idx, h, extra }: { idx: number; h: string; extra?: React.ReactNode }) => (
    <button
      type="button"
      onClick={() => setOpenIndex(idx)}
      className={cn("relative overflow-hidden bg-muted/30 group", h)}
    >
      <StorageImage
        src={images[idx]}
        bucketHint={bucketHint}
        alt=""
        loading="lazy"
        className="!w-full !h-full !object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
      {extra}
    </button>
  );

  let grid: React.ReactNode;
  if (count === 1) {
    grid = (
      <button
        type="button"
        onClick={() => setOpenIndex(0)}
        className="block w-full bg-muted/30 flex justify-center"
      >
        <StorageImage
          src={images[0]}
          bucketHint={bucketHint}
          alt=""
          loading="lazy"
          className="max-h-[600px] w-auto max-w-full h-auto object-contain"
        />
      </button>
    );
  } else if (count === 2) {
    grid = (
      <div className="grid grid-cols-2 gap-0.5 h-[320px]">
        <Tile idx={0} h="h-full" />
        <Tile idx={1} h="h-full" />
      </div>
    );
  } else if (count === 3) {
    grid = (
      <div className="grid grid-cols-2 gap-0.5 h-[320px]">
        <Tile idx={0} h="h-full row-span-2" />
        <div className="grid grid-rows-2 gap-0.5">
          <Tile idx={1} h="h-full" />
          <Tile idx={2} h="h-full" />
        </div>
      </div>
    );
  } else if (count === 4) {
    grid = (
      <div className="grid grid-cols-2 grid-rows-2 gap-0.5 h-[320px]">
        {[0, 1, 2, 3].map((i) => (
          <Tile key={i} idx={i} h="h-full" />
        ))}
      </div>
    );
  } else {
    // 5–10: 2x2 hero plus remaining as compact strip below, or a 3-col mosaic
    grid = (
      <div className="grid grid-cols-3 gap-0.5 auto-rows-[140px]">
        {images.slice(0, 9).map((_, i) => {
          const isLast = i === 8 && count > 9;
          return (
            <Tile
              key={i}
              idx={i}
              h="h-full"
              extra={
                isLast ? (
                  <span className="absolute inset-0 bg-foreground/60 text-background flex items-center justify-center text-lg font-semibold">
                    +{count - 9}
                  </span>
                ) : null
              }
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn("rounded-md overflow-hidden border border-border", className)}>
      {grid}

      {openIndex !== null && (
        <div
          className="fixed inset-0 z-[120] bg-foreground/95 flex items-center justify-center p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={close}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/10 text-background flex items-center justify-center hover:bg-background/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-4 w-10 h-10 rounded-full bg-background/10 text-background flex items-center justify-center hover:bg-background/20"
                aria-label="Previous"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-4 w-10 h-10 rounded-full bg-background/10 text-background flex items-center justify-center hover:bg-background/20"
                aria-label="Next"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <div className="max-w-[95vw] max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <StorageImage
              src={images[openIndex]}
              bucketHint={bucketHint}
              alt=""
              className="max-w-[95vw] max-h-[85vh] w-auto h-auto object-contain"
            />
            {count > 1 && (
              <p className="mt-3 text-xs text-background/70">
                {openIndex + 1} / {count}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
