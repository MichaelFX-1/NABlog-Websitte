import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { Link, useLocation } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "./Layout.js";
import { ShieldCheck, Tags, FileText, Users, ScrollText, Menu, X, FolderUp } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { cn } from "../lib/utils.js";
const sections = [
    { to: "/admin", label: "Overview", icon: ShieldCheck, end: true },
    { to: "/admin/categories", label: "Categories", icon: Tags },
    { to: "/admin/articles", label: "Articles", icon: FileText },
    { to: "/admin/materials", label: "Materials", icon: FolderUp },
    { to: "/admin/roles", label: "Roles", icon: Users },
    { to: "/admin/audit", label: "Audit log", icon: ScrollText },
];
const AdminLayout = ({ children }) => {
    const location = useLocation();
    const [open, setOpen] = useState(false);
    return (_jsx(Layout, { children: _jsxs("div", { className: "container mx-auto px-4 py-8", children: [_jsxs("div", { className: "flex items-center gap-3 mb-6", children: [_jsx("div", { className: "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center", children: _jsx(ShieldCheck, { className: "h-5 w-5 text-primary" }) }), _jsxs("div", { className: "flex-1", children: [_jsx("h1", { className: "font-heading font-bold text-2xl", children: "Admin console" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Manage the platform." })] }), _jsx("button", { className: "md:hidden p-2 rounded-lg hover:bg-secondary", onClick: () => setOpen((v) => !v), "aria-label": "Toggle admin menu", children: open ? _jsx(X, { className: "h-5 w-5" }) : _jsx(Menu, { className: "h-5 w-5" }) })] }), _jsxs("div", { className: "grid md:grid-cols-[220px_1fr] gap-6", children: [_jsx("aside", { className: cn("md:block", open ? "block" : "hidden"), children: _jsx("nav", { className: "glass-card p-2 space-y-1", children: sections.map((s) => {
                                    const active = s.end
                                        ? location.pathname === s.to
                                        : location.pathname.startsWith(s.to);
                                    return (_jsxs(Link, { to: s.to, onClick: () => setOpen(false), className: cn("flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors", active
                                            ? "bg-primary text-primary-foreground"
                                            : "hover:bg-secondary text-foreground"), children: [_jsx(s.icon, { className: "h-4 w-4" }), s.label] }, s.to));
                                }) }) }), _jsx("div", { className: "min-w-0", children: children })] })] }) }));
};
export default AdminLayout;
