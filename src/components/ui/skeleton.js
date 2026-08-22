import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { cn } from "../../lib/utils.js";
function Skeleton({ className, ...props }) {
    return _jsx("div", { className: cn("animate-pulse rounded-md bg-muted", className), ...props });
}
export { Skeleton };
