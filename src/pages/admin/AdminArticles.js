import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect, useMemo, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import AdminLayout from "../../components/AdminLayout.js";
import { Button } from "../../components/ui/button.js";
import { Input } from "../../components/ui/input.js";
import { Loader2, Trash2, EyeOff, Eye, Star, StarOff, ExternalLink } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../../integrations/supabase/client.js";
import { useToast } from "../../hooks/use-toast.js";
import { safeErrorMessage } from "../../lib/security.js";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { useCategories } from "../../hooks/useCategories.js";
const AdminArticles = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [categoryId, setCategoryId] = useState("");
    const { toast } = useToast();
    const { data: categories = [] } = useCategories();
    const load = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from("articles")
            .select("id,title,slug,author,category,category_id,published,featured,views_count,likes_count,created_at")
            .order("created_at", { ascending: false });
        if (error)
            toast({ title: "Load failed", description: safeErrorMessage(error), variant: "destructive" });
        setArticles(data ?? []);
        setLoading(false);
    };
    useEffect(() => { load(); }, []);
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return articles.filter((a) => {
            if (status === "published" && !a.published)
                return false;
            if (status === "drafts" && a.published)
                return false;
            if (status === "featured" && !a.featured)
                return false;
            if (categoryId && a.category_id !== categoryId)
                return false;
            if (q && !a.title.toLowerCase().includes(q) && !a.author.toLowerCase().includes(q))
                return false;
            return true;
        });
    }, [articles, search, status, categoryId]);
    const togglePublish = async (a) => {
        const { error } = await supabase.from("articles").update({ published: !a.published }).eq("id", a.id);
        if (error)
            return toast({ title: "Could not update", description: safeErrorMessage(error), variant: "destructive" });
        toast({ title: a.published ? "Unpublished" : "Published" });
        load();
    };
    const toggleFeature = async (a) => {
        const { error } = await supabase.from("articles").update({ featured: !a.featured }).eq("id", a.id);
        if (error)
            return toast({ title: "Could not update", description: safeErrorMessage(error), variant: "destructive" });
        toast({ title: a.featured ? "Removed from featured" : "Marked as featured" });
        load();
    };
    const remove = async (a) => {
        if (!confirm(`Delete "${a.title}"? This cannot be undone.`))
            return;
        const { error } = await supabase.from("articles").delete().eq("id", a.id);
        if (error)
            return toast({ title: "Could not delete", description: safeErrorMessage(error), variant: "destructive" });
        toast({ title: "Deleted" });
        load();
    };
    return (_jsx(AdminLayout, { children: _jsxs("div", { className: "glass-card p-5 space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between flex-wrap gap-3", children: [_jsx("h2", { className: "font-heading font-semibold", children: "All articles" }), _jsxs("span", { className: "text-xs text-muted-foreground", children: [filtered.length, " of ", articles.length] })] }), _jsxs("div", { className: "grid sm:grid-cols-3 gap-2", children: [_jsx(Input, { placeholder: "Search title or author", value: search, onChange: (e) => setSearch(e.target.value) }), _jsxs("select", { value: status, onChange: (e) => setStatus(e.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm", children: [_jsx("option", { value: "all", children: "All statuses" }), _jsx("option", { value: "published", children: "Published" }), _jsx("option", { value: "drafts", children: "Drafts" }), _jsx("option", { value: "featured", children: "Featured" })] }), _jsxs("select", { value: categoryId, onChange: (e) => setCategoryId(e.target.value), className: "h-10 rounded-md border border-input bg-background px-3 text-sm", children: [_jsx("option", { value: "", children: "All categories" }), categories.map((c) => (_jsx("option", { value: c.id, children: c.name }, c.id)))] })] }), loading ? (_jsx("div", { className: "flex justify-center py-6", children: _jsx(Loader2, { className: "h-5 w-5 animate-spin text-primary" }) })) : filtered.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground py-4", children: "No articles match the current filters." })) : (_jsx("ul", { className: "divide-y divide-border", children: filtered.map((a) => (_jsxs("li", { className: "py-3 flex items-start gap-3", children: [_jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [_jsx(Link, { to: `/articles/${a.slug}`, className: "font-medium hover:text-primary truncate", children: a.title }), a.featured && (_jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-medium uppercase tracking-wide", children: "Featured" })), !a.published && (_jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium uppercase tracking-wide", children: "Draft" }))] }), _jsxs("div", { className: "text-xs text-muted-foreground mt-0.5", children: [a.author, " \u2022 ", a.category, " \u2022 ", new Date(a.created_at).toLocaleDateString(), " \u2022", " ", a.views_count, " views \u2022 ", a.likes_count, " likes"] })] }), _jsxs("div", { className: "flex gap-1 shrink-0", children: [_jsx(Button, { size: "icon", variant: "ghost", asChild: true, title: "Open", children: _jsx(Link, { to: `/articles/${a.slug}`, children: _jsx(ExternalLink, { className: "h-4 w-4" }) }) }), _jsx(Button, { size: "icon", variant: "ghost", onClick: () => toggleFeature(a), title: a.featured ? "Unfeature" : "Feature", children: a.featured ? _jsx(StarOff, { className: "h-4 w-4" }) : _jsx(Star, { className: "h-4 w-4" }) }), _jsx(Button, { size: "icon", variant: "ghost", onClick: () => togglePublish(a), title: a.published ? "Unpublish" : "Publish", children: a.published ? _jsx(EyeOff, { className: "h-4 w-4" }) : _jsx(Eye, { className: "h-4 w-4" }) }), _jsx(Button, { size: "icon", variant: "ghost", onClick: () => remove(a), title: "Delete", children: _jsx(Trash2, { className: "h-4 w-4 text-destructive" }) })] })] }, a.id))) }))] }) }));
};
export default AdminArticles;
