import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { ImageOff } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { cn } from "../lib/utils.js";
const SIGN_TTL = 60 * 60 * 24 * 365; // 1 year
function parseRef(src, bucketHint) {
    try {
        if (/^https?:\/\//i.test(src)) {
            const m = src.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+?)(?:\?|$)/);
            if (m)
                return { bucket: m[1], path: decodeURIComponent(m[2]) };
            return null;
        }
        if (bucketHint && !src.includes("/"))
            return { bucket: bucketHint, path: src };
        const [bucket, ...rest] = src.split("/");
        if (!bucket || rest.length === 0)
            return null;
        return { bucket, path: rest.join("/") };
    }
    catch {
        return null;
    }
}
const StorageImage = ({ src, bucketHint, wrapperClassName, className, alt = "", ...rest }) => {
    const [resolved, setResolved] = useState(null);
    const [status, setStatus] = useState("loading");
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
            if (cancelled)
                return;
            setResolved(error || !data?.signedUrl ? src : data.signedUrl);
        });
        return () => {
            cancelled = true;
        };
    }, [src, bucketHint]);
    if (!resolved || status === "error") {
        return (_jsx("span", { className: cn("flex items-center justify-center bg-muted text-muted-foreground text-xs aspect-video", wrapperClassName), children: _jsx(ImageOff, { className: "h-5 w-5" }) }));
    }
    return (_jsx("img", { src: resolved, alt: alt, onLoad: () => setStatus("ok"), onError: () => setStatus("error"), className: cn("max-w-full h-auto object-contain", className), ...rest }));
};
export default StorageImage;
