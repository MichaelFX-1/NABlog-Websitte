import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Layout from "@/components/Layout";
import { ShieldCheck, Tags, FileText, Users, ScrollText, Menu, X, FolderUp } from "lucide-react";
import { cn } from "@/lib/utils";

const sections = [
  { to: "/admin", label: "Overview", icon: ShieldCheck, end: true },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/articles", label: "Articles", icon: FileText },
  { to: "/admin/materials", label: "Materials", icon: FolderUp },
  { to: "/admin/roles", label: "Roles", icon: Users },
  { to: "/admin/audit", label: "Audit log", icon: ScrollText },
];

const AdminLayout = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="font-heading font-bold text-2xl">Admin console</h1>
            <p className="text-sm text-muted-foreground">Manage the platform.</p>
          </div>
          <button
            className="md:hidden p-2 rounded-lg hover:bg-secondary"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle admin menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className="grid md:grid-cols-[220px_1fr] gap-6">
          <aside className={cn("md:block", open ? "block" : "hidden")}>
            <nav className="glass-card p-2 space-y-1">
              {sections.map((s) => {
                const active = s.end
                  ? location.pathname === s.to
                  : location.pathname.startsWith(s.to);
                return (
                  <Link
                    key={s.to}
                    to={s.to}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-secondary text-foreground"
                    )}
                  >
                    <s.icon className="h-4 w-4" />
                    {s.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminLayout;
