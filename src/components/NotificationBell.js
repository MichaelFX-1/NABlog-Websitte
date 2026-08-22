import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { Bell, Check } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { Popover, PopoverContent, PopoverTrigger, } from "./ui/popover.js";
import { useNotifications, useMarkAllRead, useMarkNotificationRead } from "../hooks/useNotifications.js";
import { formatDistanceToNow } from "https://esm.sh/date-fns@3.6.0?target=es2020&deps=react@18.3.1";
import { cn } from "../lib/utils.js";
const targetFor = (n) => {
    switch (n.reference_type) {
        case "post":
        case "post_comment":
            return "/feed";
        case "article":
            return n.reference_id ? `/articles` : "/articles";
        case "direct_message":
            return "/messages";
        case "profile":
            return "/feed";
        default:
            return "/feed";
    }
};
const NotificationBell = () => {
    const { data } = useNotifications(30);
    const markRead = useMarkNotificationRead();
    const markAll = useMarkAllRead();
    const [open, setOpen] = useState(false);
    const list = data ?? [];
    const unread = list.filter((n) => !n.is_read).length;
    return (_jsxs(Popover, { open: open, onOpenChange: setOpen, children: [_jsx(PopoverTrigger, { asChild: true, children: _jsxs("button", { className: "relative p-2 hover:bg-secondary rounded-lg transition-colors", "aria-label": `Notifications${unread ? ` (${unread} unread)` : ""}`, title: "Notifications", children: [_jsx(Bell, { className: "h-4 w-4" }), unread > 0 && (_jsx("span", { className: "absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center border-2 border-card", children: unread > 99 ? "99+" : unread }))] }) }), _jsxs(PopoverContent, { align: "end", className: "w-80 p-0", children: [_jsxs("div", { className: "flex items-center justify-between px-4 py-2 border-b", children: [_jsx("span", { className: "text-sm font-semibold", children: "Notifications" }), unread > 0 && (_jsxs("button", { onClick: () => markAll.mutate(), className: "text-xs text-primary hover:underline inline-flex items-center gap-1", disabled: markAll.isPending, children: [_jsx(Check, { className: "h-3 w-3" }), " Mark all read"] }))] }), _jsxs("div", { className: "max-h-[60vh] overflow-y-auto", children: [list.length === 0 && (_jsx("div", { className: "px-4 py-10 text-center text-sm text-muted-foreground", children: "No notifications yet" })), list.map((n) => (_jsx(Link, { to: targetFor(n), onClick: () => {
                                    if (!n.is_read)
                                        markRead.mutate(n.id);
                                    setOpen(false);
                                }, className: cn("block px-4 py-3 border-b last:border-b-0 hover:bg-secondary/60 transition-colors", !n.is_read && "bg-primary/5"), children: _jsxs("div", { className: "flex items-start gap-2", children: [_jsx("span", { className: cn("mt-1 h-2 w-2 rounded-full flex-shrink-0", n.is_read ? "bg-transparent" : "bg-primary") }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("div", { className: cn("text-sm", !n.is_read && "font-semibold"), children: n.title ?? n.type }), n.body && _jsx("div", { className: "text-xs text-muted-foreground line-clamp-2", children: n.body }), _jsx("div", { className: "text-[11px] text-muted-foreground mt-0.5", children: formatDistanceToNow(new Date(n.created_at), { addSuffix: true }) })] })] }) }, n.id)))] })] })] }));
};
export default NotificationBell;
