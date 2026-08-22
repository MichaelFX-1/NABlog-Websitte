import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Resolves a Supabase Storage reference (full URL containing
 * `/storage/v1/object/...` or a `bucket/path` string) to a long-lived signed
 * URL, then renders an <img>. Honors natural aspect ratio by default
 * (object-contain). Pass a custom className to override.
 */
type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string | null | undefined;
  bucketHint?: string;
  /** Container className applied to the wrapping <span>. */
  wrapperClassName?: string;
};

const SIGN_TTL = 60 * 60 * 24 * 365; // 1 year

function parseRef(src: string, bucketHint?: string): { bucket: string; path: string } | null {
  try {
    if (/^https?:\/\//i.test(src)) {
      const m = src.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+?)(?:\?|$)/);
      if (m) return { bucket: m[1], path: decodeURIComponent(m[2]) };
      return null;
    }
    if (bucketHint && !src.includes("/")) return { bucket: bucketHint, path: src };
    const [bucket, ...rest] = src.split("/");
    if (!bucket || rest.length === 0) return null;
    return { bucket, path: rest.join("/") };
  } catch {
    return null;
  }
}

const StorageImage = ({ src, bucketHint, wrapperClassName, className, alt = "", ...rest }: Props) => {
  const [resolved, setResolved] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    if (!src) {
      setResolved(null);
      setStatus("error");
      return;
    }
    const ref = parseRef(src, bucketHint);
    if (!ref) {
      setResolved(src);
      return;
    }
    supabase.storage
      .from(ref.bucket)
      .createSignedUrl(ref.path, SIGN_TTL)
      .then(({ data, error }) => {
        if (cancelled) return;
        setResolved(error || !data?.signedUrl ? src : data.signedUrl);
      });
    return () => {
      cancelled = true;
    };
  }, [src, bucketHint]);

  if (!resolved || status === "error") {
    return (
      <span
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground text-xs aspect-video",
          wrapperClassName,
        )}
      >
        <ImageOff className="h-5 w-5" />
      </span>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      onLoad={() => setStatus("ok")}
      onError={() => setStatus("error")}
      className={cn("max-w-full h-auto object-contain", className)}
      {...rest}
    />
  );
};

export default StorageImage;
