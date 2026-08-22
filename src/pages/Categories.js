import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import Layout from "../components/Layout.js";
import SectionHeader from "../components/SectionHeader.js";
import { Loader2, Scale } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { useCategories } from "../hooks/useCategories.js";
const Categories = () => {
    const { data: categories = [], isLoading } = useCategories();
    return (_jsx(Layout, { children: _jsx("section", { className: "py-20 bg-background", children: _jsxs("div", { className: "container mx-auto px-4", children: [_jsx(SectionHeader, { badge: "Legal Taxonomy", title: "Arbitration Categories", subtitle: "Navigate structured legal intelligence across all major arbitration domains and practice areas." }), isLoading ? (_jsx("div", { className: "flex justify-center py-12", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) })) : categories.length === 0 ? (_jsx("p", { className: "text-center text-sm text-muted-foreground py-8", children: "No categories yet. An administrator can create them." })) : (_jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6", children: categories.map((c) => (_jsxs(Link, { to: `/categories/${c.slug}`, className: "glass-card hover-lift p-6 group block", children: [_jsx(Scale, { className: "h-10 w-10 text-primary mb-4 group-hover:scale-110 transition-transform" }), _jsx("h3", { className: "font-heading font-semibold mb-1", children: c.name }), c.description && (_jsx("p", { className: "text-muted-foreground text-sm line-clamp-3", children: c.description })), _jsx("span", { className: "text-xs text-primary font-medium mt-3 inline-block", children: "Browse materials & articles \u2192" })] }, c.id))) }))] }) }) }));
};
export default Categories;
