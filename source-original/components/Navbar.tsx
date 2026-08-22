import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Scale, User, LogOut, MessageSquare, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import UserBadge from "./UserBadge";
import UserAvatar from "./UserAvatar";
import GlobalSearch from "./GlobalSearch";
import NotificationBell from "./NotificationBell";
import { useUnreadMessageCount } from "@/hooks/useUnreadMessages";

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

  return (
    <nav className="sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <Scale className="h-6 w-6 text-primary transition-transform duration-300 group-hover:rotate-12" />
          <span className="text-xl font-heading font-bold">
            <span className="text-primary">NAB</span>log.
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden lg:flex items-center gap-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link text-sm ${location.pathname === item.path ? "text-primary after:scale-x-100 after:origin-bottom-left" : ""}`}
            >
              {item.label}
            </Link>
          ))}
          <GlobalSearch />

          {user && profile ? (
            <div className="flex items-center gap-2 ml-2">
              {isAdmin && (
                <Link to="/admin" className="p-2 hover:bg-secondary rounded-lg transition-colors text-primary" title="Admin">
                  <ShieldCheck className="h-4 w-4" />
                </Link>
              )}
              <NotificationBell />
              <Link to="/messages" className="relative p-2 hover:bg-secondary rounded-lg transition-colors" title="Messages">
                <MessageSquare className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </Link>
              <Link to={`/profile/${profile.username}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary transition-colors">
                <UserAvatar src={profile.avatar_url} alt={profile.display_name} size="xs" />
                <span className="text-sm font-medium">{profile.display_name}</span>
                <UserBadge role={profile.role as "arbitrator" | "user"} />
              </Link>
              <button onClick={signOut} className="p-2 hover:bg-secondary rounded-lg transition-colors text-muted-foreground hover:text-destructive" title="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="ml-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile */}
        <div className="lg:hidden flex items-center gap-2">
          <GlobalSearch />
          {user && profile && (
            <Link to={`/profile/${profile.username}`} className="p-1">
              <UserAvatar src={profile.avatar_url} alt={profile.display_name} size="xs" />
            </Link>
          )}
          <button
            className="p-2 text-foreground hover:text-primary transition-colors"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-card border-b border-border animate-fade-up">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-secondary"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setOpen(false)} className="py-2 px-3 rounded-lg text-sm font-medium hover:bg-secondary text-primary">Admin</Link>
                )}
                <Link to="/messages" onClick={() => setOpen(false)} className="py-2 px-3 rounded-lg text-sm font-medium hover:bg-secondary">Messages</Link>
                <button onClick={() => { signOut(); setOpen(false); }} className="py-2 px-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 text-left">
                  Sign Out
                </button>
              </>
            ) : (
              <Link to="/auth" onClick={() => setOpen(false)} className="py-2 px-3 rounded-lg text-sm font-medium bg-primary text-primary-foreground text-center">
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
