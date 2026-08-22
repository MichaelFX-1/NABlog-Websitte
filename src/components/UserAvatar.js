import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { User as UserIcon } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { cn } from "../lib/utils.js";
const sizeMap = {
    xs: { box: "w-6 h-6", icon: "h-3 w-3" },
    sm: { box: "w-8 h-8", icon: "h-4 w-4" },
    md: { box: "w-10 h-10", icon: "h-5 w-5" },
    lg: { box: "w-16 h-16", icon: "h-7 w-7" },
    xl: { box: "w-24 h-24", icon: "h-10 w-10" },
};
const SIGN_TTL = 60 * 60 * 24 * 365;
function parseRef(src) {
    try {
        if (/^https?:\/\//i.test(src)) {
            const m = src.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+?)(?:\?|$)/);
            if (m)
                return { bucket: m[1], path: decodeURIComponent(m[2]) };
            return null;
        }
        if (!src.includes("/"))
            return { bucket: "avatars", path: src };
        const [bucket, ...rest] = src.split("/");
        return { bucket, path: rest.join("/") };
    }
    catch {
        return null;
    }
}
const UserAvatar = ({ src, alt = "", size = "md", className }) => {
    const [resolved, setResolved] = useState(null);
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
            if (cancelled)
                return;
            setResolved(error || !data?.signedUrl ? null : data.signedUrl);
        });
        return () => {
            cancelled = true;
        };
    }, [src]);
    return (_jsx("span", { className: cn(sz.box, "rounded-full overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0", className), children: resolved && !errored ? (_jsx("img", { src: resolved, alt: alt, className: "w-full h-full object-cover", onError: () => setErrored(true) })) : (_jsx(UserIcon, { className: cn(sz.icon, "text-primary") })) }));
};
export default UserAvatar;
