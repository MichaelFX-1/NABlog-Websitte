import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { useAuth } from "../contexts/AuthContext.js";
import { Plus } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import PostComposer from "./PostComposer.js";
/**
 * Bottom-RIGHT floating action button: SHARP 5-point star, larger (80px),
 * raised (bottom-8), with a strong shadow and gentle hover float.
 */
const FloatingPostButton = () => {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    if (!user)
        return null;
    // Sharp 5-point star polygon (outer r=48, inner r=20, centered at 50,50)
    // Points computed at angles -90, -18, 54, 126, 198 (outer) and offset (inner).
    const starPoints = "50,2 61,38 98,38 68,60 79,96 50,74 21,96 32,60 2,38 39,38";
    return (_jsxs(_Fragment, { children: [_jsx("button", { onClick: () => setOpen(true), className: "fixed bottom-8 right-6 z-50 group focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 rounded-full animate-[float_3s_ease-in-out_infinite]", "aria-label": "Create new post", title: "Create a post", style: { filter: "drop-shadow(0 12px 24px hsl(152 90% 30% / 0.45))" }, children: _jsxs("div", { className: "relative w-20 h-20 sm:w-[88px] sm:h-[88px] transition-transform duration-300 group-hover:scale-110 group-active:scale-95", children: [_jsxs("svg", { viewBox: "0 0 100 100", className: "w-full h-full", children: [_jsx("defs", { children: _jsxs("radialGradient", { id: "starGrad", cx: "50%", cy: "40%", r: "60%", children: [_jsx("stop", { offset: "0%", stopColor: "hsl(152, 90%, 50%)" }), _jsx("stop", { offset: "100%", stopColor: "hsl(var(--primary))" })] }) }), _jsx("polygon", { points: starPoints, fill: "url(#starGrad)", stroke: "hsl(152, 90%, 25%)", strokeWidth: "2", strokeLinejoin: "miter" })] }), _jsx("div", { className: "absolute inset-0 flex items-center justify-center pointer-events-none", children: _jsx(Plus, { className: "h-9 w-9 text-primary-foreground drop-shadow-md", strokeWidth: 3.5 }) })] }) }), _jsx(PostComposer, { open: open, onOpenChange: setOpen })] }));
};
export default FloatingPostButton;
