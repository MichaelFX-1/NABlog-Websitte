import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, ShieldPlus, ShieldMinus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { safeErrorMessage } from "@/lib/security";

type AppRole = "admin" | "arbitrator" | "user";

type Row = {
  user_id: string;
  username: string;
  display_name: string;
  roles: AppRole[];
};

const AdminRoles = () => {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const { data: roles } = await supabase
      .from("user_roles" as never)
      .select("user_id, role");
    const ids = Array.from(new Set(((roles as { user_id: string }[] | null) ?? []).map((r) => r.user_id)));
    if (ids.length === 0) { setRows([]); setLoading(false); return; }
    const { data: profiles } = await supabase
      .from("profiles")
      .select("user_id, username, display_name")
      .in("user_id", ids);
    const map = new Map<string, Row>();
    (profiles ?? []).forEach((p) => map.set(p.user_id, { user_id: p.user_id, username: p.username, display_name: p.display_name, roles: [] }));
    ((roles as { user_id: string; role: AppRole }[] | null) ?? []).forEach((r) => {
      const row = map.get(r.user_id);
      if (row) row.roles.push(r.role);
    });
    setRows(Array.from(map.values()).sort((a, b) => a.display_name.localeCompare(b.display_name)));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const grant = async (userId: string, role: AppRole) => {
    const { error } = await supabase.from("user_roles" as never).insert({ user_id: userId, role } as never);
    if (error) return toast({ title: "Could not grant", description: safeErrorMessage(error), variant: "destructive" });
    toast({ title: `Granted ${role}` });
    load();
  };

  const revoke = async (userId: string, role: AppRole) => {
    if (role === "admin" && !confirm("Revoke admin role?")) return;
    const { error } = await supabase
      .from("user_roles" as never)
      .delete()
      .eq("user_id", userId)
      .eq("role", role);
    if (error) return toast({ title: "Could not revoke", description: safeErrorMessage(error), variant: "destructive" });
    toast({ title: `Revoked ${role}` });
    load();
  };

  const filtered = rows.filter((r) =>
    !search ||
    r.username.toLowerCase().includes(search.toLowerCase()) ||
    r.display_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="glass-card p-5 mb-4">
        <Input placeholder="Search by username or display name…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="glass-card p-5">
        <h2 className="font-heading font-semibold mb-4">Users with roles</h2>
        {loading ? (
          <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">No matching users.</p>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((r) => (
              <li key={r.user_id} className="py-3 flex items-center gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{r.display_name}</div>
                  <div className="text-xs text-muted-foreground">@{r.username}</div>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {r.roles.map((role) => (
                      <span key={role} className="px-2 py-0.5 text-[10px] rounded bg-primary/10 text-primary uppercase">{role}</span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  {(["arbitrator", "admin"] as AppRole[]).map((role) =>
                    r.roles.includes(role) ? (
                      <Button key={role} size="sm" variant="outline" onClick={() => revoke(r.user_id, role)}>
                        <ShieldMinus className="h-3 w-3 mr-1" /> Revoke {role}
                      </Button>
                    ) : (
                      <Button key={role} size="sm" variant="outline" onClick={() => grant(r.user_id, role)}>
                        <ShieldPlus className="h-3 w-3 mr-1" /> Grant {role}
                      </Button>
                    )
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground mt-4">
          Only users who already exist in the system appear here. New users without any role are not listed because role-less profiles are managed via signup defaults.
        </p>
      </div>
    </AdminLayout>
  );
};

export default AdminRoles;
