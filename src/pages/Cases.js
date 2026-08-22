import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import SectionHeader from "../components/SectionHeader.js";
import { useCases } from "../hooks/useCases.js";
import { useAuth } from "../contexts/AuthContext.js";
import { Button } from "../components/ui/button.js";
import { Loader2, Plus, Briefcase } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const STATUS_LABEL = {
    open: "Open",
    in_review: "In Review",
    resolved: "Resolved",
    closed: "Closed",
};
const Cases = () => {
    const { user } = useAuth();
    const { data: cases, isLoading } = useCases();
    return (_jsx(Layout, { children: _jsx("section", { className: "py-16 bg-background", children: _jsxs("div", { className: "container mx-auto px-4 max-w-5xl", children: [_jsxs("div", { className: "flex items-start justify-between gap-4 mb-8 flex-wrap", children: [_jsx(SectionHeader, { badge: "Arbitration", title: "My Cases", subtitle: "Cases you have filed or been assigned to." }), user && (_jsx(Button, { asChild: true, children: _jsxs(Link, { to: "/cases/new", children: [_jsx(Plus, { className: "h-4 w-4 mr-1" }), " New case"] }) }))] }), !user ? (_jsxs("p", { className: "text-muted-foreground", children: ["Please ", _jsx(Link, { to: "/auth", className: "text-primary underline", children: "sign in" }), " to view cases."] })) : isLoading ? (_jsx("div", { className: "flex justify-center py-16", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) })) : cases && cases.length > 0 ? (_jsx("div", { className: "space-y-3", children: cases.map((c) => (_jsxs(Link, { to: `/cases/${c.id}`, className: "block glass-card p-5 hover-lift", children: [_jsxs("div", { className: "flex items-center justify-between gap-4 mb-2", children: [_jsx("h3", { className: "font-heading font-semibold text-lg line-clamp-1", children: c.title }), _jsx("span", { className: "text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium whitespace-nowrap", children: STATUS_LABEL[c.status] ?? c.status })] }), _jsx("p", { className: "text-sm text-muted-foreground line-clamp-2", children: c.description }), _jsxs("div", { className: "mt-3 text-xs text-muted-foreground", children: ["Filed ", new Date(c.created_at).toLocaleDateString(), c.assigned_to ? " • Assigned" : " • Awaiting assignment"] })] }, c.id))) })) : (_jsxs("div", { className: "text-center py-16 glass-card", children: [_jsx(Briefcase, { className: "h-10 w-10 text-muted-foreground mx-auto mb-3" }), _jsx("p", { className: "text-muted-foreground mb-4", children: "No cases yet." }), _jsx(Button, { asChild: true, children: _jsx(Link, { to: "/cases/new", children: "File your first case" }) })] }))] }) }) }));
};
export default Cases;
