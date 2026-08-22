import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useParams, Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import SectionHeader from "../components/SectionHeader.js";
import { useQuery } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { Loader2, FileText, Image as ImageIcon, Download, ArrowLeft } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useCategoryMaterials, materialPublicUrl } from "../hooks/useCategoryMaterials.js";
const formatBytes = (n) => {
    if (n < 1024)
        return `${n} B`;
    if (n < 1024 * 1024)
        return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / 1024 / 1024).toFixed(1)} MB`;
};
const CategoryDetail = () => {
    const { slug } = useParams();
    const { data: category, isLoading: catLoading } = useQuery({
        queryKey: ["category", slug],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("categories")
                .select("*")
                .eq("slug", slug)
                .maybeSingle();
            if (error)
                throw error;
            return data ?? null;
        },
        enabled: !!slug,
    });
    const { data: articles = [], isLoading: artsLoading } = useQuery({
        queryKey: ["articles-by-category", category?.id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("articles")
                .select("*")
                .eq("category_id", category.id)
                .eq("published", true)
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            return data ?? [];
        },
        enabled: !!category?.id,
    });
    const { data: materials = [], isLoading: matsLoading } = useCategoryMaterials(category?.id);
    if (catLoading) {
        return (_jsx(Layout, { children: _jsx("div", { className: "flex justify-center py-32", children: _jsx(Loader2, { className: "h-8 w-8 animate-spin text-primary" }) }) }));
    }
    if (!category) {
        return (_jsx(Layout, { children: _jsxs("div", { className: "container mx-auto px-4 py-20 text-center", children: [_jsx("h1", { className: "text-2xl font-heading font-bold", children: "Category not found" }), _jsx(Link, { to: "/categories", className: "text-primary hover:underline mt-4 inline-block", children: "\u2190 Back to categories" })] }) }));
    }
    return (_jsx(Layout, { children: _jsx("section", { className: "py-16 bg-background", children: _jsxs("div", { className: "container mx-auto px-4 max-w-5xl", children: [_jsxs(Link, { to: "/categories", className: "inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4", children: [_jsx(ArrowLeft, { className: "h-4 w-4 mr-1" }), " All categories"] }), _jsx(SectionHeader, { badge: "Legal Taxonomy", title: category.name, subtitle: category.description ?? "Curated articles and arbitrator materials in this practice area." }), _jsxs("div", { className: "mb-12", children: [_jsx("h2", { className: "font-heading font-semibold text-xl mb-4", children: "Arbitrator materials" }), matsLoading ? (_jsx("div", { className: "flex justify-center py-8", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) })) : materials.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No materials have been uploaded for this category yet." })) : (_jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: materials.map((m) => {
                                    const isImage = m.mime_type.startsWith("image/");
                                    const Icon = isImage ? ImageIcon : FileText;
                                    const url = materialPublicUrl(m.file_path);
                                    return (_jsxs("a", { href: url, target: "_blank", rel: "noopener noreferrer", className: "glass-card hover-lift p-5 flex flex-col group", children: [isImage ? (_jsx("div", { className: "aspect-video rounded-md overflow-hidden mb-3 bg-secondary", children: _jsx("img", { src: url, alt: m.name, loading: "lazy", className: "w-full h-full object-cover group-hover:scale-105 transition-transform" }) })) : (_jsx("div", { className: "aspect-video rounded-md mb-3 bg-primary/5 flex items-center justify-center", children: _jsx(Icon, { className: "h-10 w-10 text-primary" }) })), _jsx("h3", { className: "font-semibold text-sm line-clamp-2", children: m.name }), m.description && _jsx("p", { className: "text-xs text-muted-foreground mt-1 line-clamp-2", children: m.description }), _jsxs("div", { className: "mt-3 flex items-center justify-between text-xs text-muted-foreground", children: [_jsx("span", { children: formatBytes(m.file_size) }), _jsxs("span", { className: "inline-flex items-center text-primary font-medium", children: [_jsx(Download, { className: "h-3 w-3 mr-1" }), " Open"] })] })] }, m.id));
                                }) }))] }), _jsxs("div", { children: [_jsx("h2", { className: "font-heading font-semibold text-xl mb-4", children: "Articles" }), artsLoading ? (_jsx("div", { className: "flex justify-center py-8", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) })) : articles.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No published articles in this category yet." })) : (_jsx("ul", { className: "divide-y divide-border", children: articles.map((a) => (_jsx("li", { className: "py-4", children: _jsxs(Link, { to: `/articles/${a.slug}`, className: "block group", children: [_jsx("h3", { className: "font-semibold group-hover:text-primary", children: a.title }), _jsx("p", { className: "text-sm text-muted-foreground line-clamp-2 mt-1", children: a.excerpt }), _jsxs("p", { className: "text-xs text-muted-foreground mt-2", children: [a.author, " \u2022 ", new Date(a.created_at).toLocaleDateString()] })] }) }, a.id))) }))] })] }) }) }));
};
export default CategoryDetail;
