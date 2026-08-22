import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState, useEffect } from "https://esm.sh/react@18.3.1?target=es2020";
import { Search, Loader2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { Input } from "./ui/input.js";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
const GlobalSearch = () => {
    const [q, setQ] = useState("");
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (!q.trim()) {
            setResults(null);
            return;
        }
        const t = setTimeout(async () => {
            setLoading(true);
            const { data } = await supabase.functions.invoke("search-global", { method: "GET" })
                .catch(() => ({ data: null }));
            // Edge function uses query param; fall back to direct fetch
            try {
                const url = `${(window.NABLOG_CONFIG?.SUPABASE_URL || "")}/functions/v1/search-global?q=${encodeURIComponent(q)}`;
                const r = await fetch(url, { headers: { Authorization: `Bearer ${(window.NABLOG_CONFIG?.SUPABASE_PUBLISHABLE_KEY || "")}` } });
                if (r.ok)
                    setResults(await r.json());
            }
            catch { /* noop */ }
            setLoading(false);
        }, 300);
        return () => clearTimeout(t);
    }, [q]);
    return (_jsxs("div", { className: "relative w-full max-w-md", children: [_jsxs("div", { className: "relative", children: [_jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" }), _jsx(Input, { value: q, onChange: (e) => setQ(e.target.value), onFocus: () => setOpen(true), onBlur: () => setTimeout(() => setOpen(false), 200), placeholder: "Search posts, articles, people...", className: "pl-9" })] }), open && q && (_jsxs("div", { className: "absolute top-full mt-1 left-0 right-0 bg-popover border border-border rounded-md shadow-lg max-h-96 overflow-auto z-50", children: [loading && _jsxs("div", { className: "p-3 text-sm text-muted-foreground flex items-center gap-2", children: [_jsx(Loader2, { className: "h-3 w-3 animate-spin" }), " Searching..."] }), results && (_jsxs(_Fragment, { children: [results.profiles?.length > 0 && _jsxs("div", { className: "p-2", children: [_jsx("p", { className: "text-xs font-semibold text-muted-foreground px-2", children: "People" }), results.profiles.map((p) => (_jsxs(Link, { to: `/profile/${p.username}`, className: "block px-2 py-1 hover:bg-muted rounded text-sm", children: [p.display_name, " ", _jsxs("span", { className: "text-muted-foreground", children: ["@", p.username] })] }, p.username)))] }), results.articles?.length > 0 && _jsxs("div", { className: "p-2 border-t border-border", children: [_jsx("p", { className: "text-xs font-semibold text-muted-foreground px-2", children: "Articles" }), results.articles.map((a) => (_jsx(Link, { to: `/articles/${a.slug}`, className: "block px-2 py-1 hover:bg-muted rounded text-sm truncate", children: a.title }, a.id)))] }), results.posts?.length > 0 && _jsxs("div", { className: "p-2 border-t border-border", children: [_jsx("p", { className: "text-xs font-semibold text-muted-foreground px-2", children: "Posts" }), results.posts.map((p) => (_jsx(Link, { to: "/feed", className: "block px-2 py-1 hover:bg-muted rounded text-sm truncate", children: p.content.slice(0, 80) }, p.id)))] }), !results.posts?.length && !results.articles?.length && !results.profiles?.length && !loading && (_jsx("p", { className: "p-3 text-sm text-muted-foreground", children: "No results" }))] }))] }))] }));
};
export default GlobalSearch;
