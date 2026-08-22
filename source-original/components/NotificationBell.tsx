import { useState } from "react";
import { Bell, Check } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useNotifications, useMarkAllRead, useMarkNotificationRead, type AppNotification } from "@/hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const targetFor = (n: AppNotification): string => {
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="relative p-2 hover:bg-secondary rounded-lg transition-colors"
          aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center border-2 border-card">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-4 py-2 border-b">
          <span className="text-sm font-semibold">Notifications</span>
          {unread > 0 && (
            <button
              onClick={() => markAll.mutate()}
              className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              disabled={markAll.isPending}
            >
              <Check className="h-3 w-3" /> Mark all read
            </button>
          )}
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {list.length === 0 && (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">No notifications yet</div>
          )}
          {list.map((n) => (
            <Link
              key={n.id}
              to={targetFor(n)}
              onClick={() => {
                if (!n.is_read) markRead.mutate(n.id);
                setOpen(false);
              }}
              className={cn(
                "block px-4 py-3 border-b last:border-b-0 hover:bg-secondary/60 transition-colors",
                !n.is_read && "bg-primary/5",
              )}
            >
              <div className="flex items-start gap-2">
                <span className={cn("mt-1 h-2 w-2 rounded-full flex-shrink-0", n.is_read ? "bg-transparent" : "bg-primary")} />
                <div className="flex-1 min-w-0">
                  <div className={cn("text-sm", !n.is_read && "font-semibold")}>{n.title ?? n.type}</div>
                  {n.body && <div className="text-xs text-muted-foreground line-clamp-2">{n.body}</div>}
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
