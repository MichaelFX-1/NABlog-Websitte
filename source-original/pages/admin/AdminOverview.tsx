import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, FileText, Tags, Users, Briefcase } from "lucide-react";

type Counts = {
  articles: number;
  categories: number;
  cases: number;
  arbitrators: number;
};

const Card = ({ icon: Icon, label, value }: { icon: typeof FileText; label: string; value: number | string }) => (
  <div className="glass-card p-5">
    <div className="flex items-center gap-3 mb-2">
      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
    <div className="font-heading text-2xl font-bold">{value}</div>
  </div>
);

const AdminOverview = () => {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [articles, categories, cases, roles] = await Promise.all([
        supabase.from("articles").select("id", { count: "exact", head: true }),
        supabase.from("categories" as never).select("id", { count: "exact", head: true }),
        supabase.from("cases").select("id", { count: "exact", head: true }),
        supabase.from("user_roles" as never).select("id", { count: "exact", head: true }).in("role", ["arbitrator", "admin"]),
      ]);
      setCounts({
        articles: articles.count ?? 0,
        categories: categories.count ?? 0,
        cases: cases.count ?? 0,
        arbitrators: roles.count ?? 0,
      });
      setLoading(false);
    })();
  }, []);

  if (loading || !counts) {
    return (
      <AdminLayout>
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card icon={FileText} label="Articles" value={counts.articles} />
        <Card icon={Tags} label="Categories" value={counts.categories} />
        <Card icon={Briefcase} label="Cases" value={counts.cases} />
        <Card icon={Users} label="Arbitrators" value={counts.arbitrators} />
      </div>
      <div className="glass-card p-6 mt-6">
        <h2 className="font-heading font-semibold mb-2">Security model</h2>
        <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-5">
          <li>All tables enforce Row-Level Security; admin powers come from the <code>user_roles</code> table.</li>
          <li>Articles can only be published by verified arbitrators.</li>
          <li>Cases are visible only to the parties and admins.</li>
          <li>Phone OTPs and rate limits are service-role only — never readable from the client.</li>
        </ul>
      </div>
    </AdminLayout>
  );
};

export default AdminOverview;
