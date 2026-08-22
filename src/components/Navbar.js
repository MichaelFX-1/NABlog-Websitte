import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { Link, useLocation } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { Menu, X, Scale, LogOut, MessageSquare, ShieldCheck } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useAuth } from "../contexts/AuthContext.js";
import UserBadge from "./UserBadge.js";
import UserAvatar from "./UserAvatar.js";
import GlobalSearch from "./GlobalSearch.js";
import NotificationBell from "./NotificationBell.js";
import { useUnreadMessageCount } from "../hooks/useUnreadMessages.js";
const navItems = [
    { label: "Home", path: "/" },
    { label: "Feed", path: "/feed" },
    { label: "Articles", path: "/articles" },
    { label: "Arbitration", path: "/arbitration" },
    { label: "Cases", path: "/cases" },
    { label: "Awards", path: "/awards" },
    { label: "Categories", path: "/categories" },
    { label: "About", path: "/about" },
    { label: "Contact", path: "/contact" },
];
const Navbar = () => {
    const [open, setOpen] = useState(false);
    const location = useLocation();
    const { user, profile, isAdmin, signOut } = useAuth();
    const unread = useUnreadMessageCount();
    return (_jsxs("nav", { className: "sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border", children: [_jsxs("div", { className: "container mx-auto flex items-center justify-between h-16 px-4", children: [_jsxs(Link, { to: "/", className: "flex items-center gap-2 group", children: [_jsx(Scale, { className: "h-6 w-6 text-primary transition-transform duration-300 group-hover:rotate-12" }), _jsxs("span", { className: "text-xl font-heading font-bold", children: [_jsx("span", { className: "text-primary", children: "NAB" }), "log."] })] }), _jsxs("div", { className: "hidden lg:flex items-center gap-4", children: [navItems.map((item) => (_jsx(Link, { to: item.path, className: `nav-link text-sm ${location.pathname === item.path ? "text-primary after:scale-x-100 after:origin-bottom-left" : ""}`, children: item.label }, item.path))), _jsx(GlobalSearch, {}), user && profile ? (_jsxs("div", { className: "flex items-center gap-2 ml-2", children: [isAdmin && (_jsx(Link, { to: "/admin", className: "p-2 hover:bg-secondary rounded-lg transition-colors text-primary", title: "Admin", children: _jsx(ShieldCheck, { className: "h-4 w-4" }) })), _jsx(NotificationBell, {}), _jsxs(Link, { to: "/messages", className: "relative p-2 hover:bg-secondary rounded-lg transition-colors", title: "Messages", children: [_jsx(MessageSquare, { className: "h-4 w-4" }), unread > 0 && (_jsx("span", { className: "absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center", children: unread > 99 ? "99+" : unread }))] }), _jsxs(Link, { to: `/profile/${profile.username}`, className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary transition-colors", children: [_jsx(UserAvatar, { src: profile.avatar_url, alt: profile.display_name, size: "xs" }), _jsx("span", { className: "text-sm font-medium", children: profile.display_name }), _jsx(UserBadge, { role: profile.role })] }), _jsx("button", { onClick: signOut, className: "p-2 hover:bg-secondary rounded-lg transition-colors text-muted-foreground hover:text-destructive", title: "Sign out", children: _jsx(LogOut, { className: "h-4 w-4" }) })] })) : (_jsx(Link, { to: "/auth", className: "ml-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors", children: "Sign In" }))] }), _jsxs("div", { className: "lg:hidden flex items-center gap-2", children: [_jsx(GlobalSearch, {}), user && profile && (_jsx(Link, { to: `/profile/${profile.username}`, className: "p-1", children: _jsx(UserAvatar, { src: profile.avatar_url, alt: profile.display_name, size: "xs" }) })), _jsx("button", { className: "p-2 text-foreground hover:text-primary transition-colors", onClick: () => setOpen(!open), "aria-label": "Toggle menu", children: open ? _jsx(X, { className: "h-6 w-6" }) : _jsx(Menu, { className: "h-6 w-6" }) })] })] }), open && (_jsx("div", { className: "lg:hidden bg-card border-b border-border animate-fade-up", children: _jsxs("div", { className: "container mx-auto px-4 py-4 flex flex-col gap-2", children: [navItems.map((item) => (_jsx(Link, { to: item.path, onClick: () => setOpen(false), className: `py-2 px-3 rounded-lg text-sm font-medium transition-colors ${location.pathname === item.path
                                ? "bg-primary text-primary-foreground"
                                : "hover:bg-secondary"}`, children: item.label }, item.path))), user ? (_jsxs(_Fragment, { children: [isAdmin && (_jsx(Link, { to: "/admin", onClick: () => setOpen(false), className: "py-2 px-3 rounded-lg text-sm font-medium hover:bg-secondary text-primary", children: "Admin" })), _jsx(Link, { to: "/messages", onClick: () => setOpen(false), className: "py-2 px-3 rounded-lg text-sm font-medium hover:bg-secondary", children: "Messages" }), _jsx("button", { onClick: () => { signOut(); setOpen(false); }, className: "py-2 px-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 text-left", children: "Sign Out" })] })) : (_jsx(Link, { to: "/auth", onClick: () => setOpen(false), className: "py-2 px-3 rounded-lg text-sm font-medium bg-primary text-primary-foreground text-center", children: "Sign In" }))] }) }))] }));
};
export default Navbar;
