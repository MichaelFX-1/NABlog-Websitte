import { useEffect, useState } from "react";
import { User as UserIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Circular user avatar that resolves Supabase Storage references (public URLs
 * pointing at the `avatars` bucket, or bare `bucket/path` strings) into signed
 * URLs so they render even when the bucket is private. Falls back to a User
 * icon on missing/broken images. Use this everywhere an avatar is shown so
 * behavior stays identical across Feed, Profile, Comments, Navbar, etc.
 */
type Size = "xs" | "sm" | "md" | "lg" | "xl";

const sizeMap: Record<Size, { box: string; icon: string }> = {
  xs: { box: "w-6 h-6", icon: "h-3 w-3" },
  sm: { box: "w-8 h-8", icon: "h-4 w-4" },
  md: { box: "w-10 h-10", icon: "h-5 w-5" },
  lg: { box: "w-16 h-16", icon: "h-7 w-7" },
  xl: { box: "w-24 h-24", icon: "h-10 w-10" },
};

const SIGN_TTL = 60 * 60 * 24 * 365;

function parseRef(src: string): { bucket: string; path: string } | null {
  try {
    if (/^https?:\/\//i.test(src)) {
      const m = src.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+?)(?:\?|$)/);
      if (m) return { bucket: m[1], path: decodeURIComponent(m[2]) };
      return null;
    }
    if (!src.includes("/")) return { bucket: "avatars", path: src };
    const [bucket, ...rest] = src.split("/");
    return { bucket, path: rest.join("/") };
  } catch {
    return null;
  }
}

interface Props {
  src?: string | null;
  alt?: string;
  size?: Size;
  className?: string;
}

const UserAvatar = ({ src, alt = "", size = "md", className }: Props) => {
  const [resolved, setResolved] = useState<string | null>(null);
  const [errored, setErrored] = useState(false);
  const sz = sizeMap[size];

  useEffect(() => {
    let cancelled = false;
    setErrored(false);
    if (!src) {
      setResolved(null);
      return;
    }
    const ref = parseRef(src);
    if (!ref) {
      setResolved(src);
      return;
    }
    supabase.storage
      .from(ref.bucket)
      .createSignedUrl(ref.path, SIGN_TTL)
      .then(({ data, error }) => {
        if (cancelled) return;
        setResolved(error || !data?.signedUrl ? null : data.signedUrl);
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <span
      className={cn(
        sz.box,
        "rounded-full overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0",
        className,
      )}
    >
      {resolved && !errored ? (
        <img
          src={resolved}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => setErrored(true)}
        />
      ) : (
        <UserIcon className={cn(sz.icon, "text-primary")} />
      )}
    </span>
  );
};

export default UserAvatar;
