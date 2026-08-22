import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import SectionHeader from "../components/SectionHeader.js";
import NewsletterSection from "../components/NewsletterSection.js";
import StorageImage from "../components/StorageImage.js";
import { useArticles } from "../hooks/useArticles.js";
import { Calendar, User, Eye, Loader2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const categories = [
    "All",
    "Arbitration Law",
    "International Arbitration",
    "ISDS",
    "ADR",
    "Employment Law",
    "Maritime Arbitration",
    "Construction Arbitration",
    "Oil & Gas Arbitration",
    "Sports Arbitration",
    "Technology",
];
const Articles = () => {
    const [selectedCategory, setSelectedCategory] = useState("All");
    const { data: articles, isLoading } = useArticles(selectedCategory === "All" ? undefined : selectedCategory);
    return (_jsxs(Layout, { children: [_jsx("section", { className: "py-20 bg-background", children: _jsxs("div", { className: "container mx-auto px-4", children: [_jsx(SectionHeader, { badge: "Legal Research", title: "Articles & Publications", subtitle: "In-depth legal commentary, arbitration research, and dispute resolution analysis from our editorial team." }), _jsx("div", { className: "flex flex-wrap gap-2 mb-10", children: categories.map((cat) => (_jsx("button", { onClick: () => setSelectedCategory(cat), className: `px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedCategory === cat
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-secondary text-foreground hover:bg-primary/10 hover:text-primary"}`, children: cat }, cat))) }), isLoading && (_jsx("div", { className: "flex justify-center py-12", children: _jsx(Loader2, { className: "h-8 w-8 animate-spin text-primary" }) })), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: articles?.map((article) => {
                                const excerptLimit = 160;
                                const excerpt = article.excerpt ?? "";
                                const longExcerpt = excerpt.length > excerptLimit;
                                return (_jsxs("article", { className: "glass-card hover-lift group overflow-hidden flex flex-col", children: [article.image && (_jsx(Link, { to: `/articles/${article.slug}`, className: "block bg-muted/30 flex justify-center overflow-hidden", children: _jsx(StorageImage, { src: article.image, bucketHint: "article-images", alt: article.title, loading: "lazy", className: "max-h-[420px] w-auto max-w-full h-auto object-contain" }) })), _jsxs("div", { className: "p-6 flex flex-col flex-1", children: [_jsx("span", { className: "inline-block self-start px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3", children: article.category }), _jsx("h2", { className: "font-heading font-bold text-xl leading-snug mb-2 group-hover:text-primary transition-colors", children: _jsx(Link, { to: `/articles/${article.slug}`, className: "hover:underline", children: article.title }) }), _jsxs("p", { className: "text-muted-foreground text-sm leading-relaxed mb-4", children: [longExcerpt ? excerpt.slice(0, excerptLimit).trimEnd() + "… " : excerpt + " ", _jsx(Link, { to: `/articles/${article.slug}`, className: "text-primary font-medium hover:underline", children: "Read more" })] }), _jsxs("div", { className: "mt-auto flex items-center justify-between text-xs text-muted-foreground", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx(User, { className: "h-3 w-3" }), " ", article.author] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Eye, { className: "h-3 w-3" }), " ", article.views_count] }), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Calendar, { className: "h-3 w-3" }), new Date(article.created_at).toLocaleDateString("en-NG", {
                                                                            month: "short", day: "numeric", year: "numeric",
                                                                        })] })] })] })] })] }, article.id));
                            }) }), articles?.length === 0 && !isLoading && (_jsx("p", { className: "text-center text-muted-foreground py-12", children: "No articles found in this category." }))] }) }), _jsx(NewsletterSection, {})] }));
};
export default Articles;
