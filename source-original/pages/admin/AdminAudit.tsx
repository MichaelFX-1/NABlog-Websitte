import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type AuditRow = {
  id: string;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  user_id: string | null;
  created_at: string;
  metadata: Record<string, unknown> | null;
};

const AdminAudit = () => {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      setRows((data as AuditRow[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <AdminLayout>
      <div className="glass-card p-5">
        <h2 className="font-heading font-semibold mb-4">Recent audit events (latest 200)</h2>
        {loading ? (
          <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No audit events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="py-2 pr-3">When</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Resource</th>
                  <th className="py-2 pr-3">User</th>
                  <th className="py-2">Metadata</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-border/50 align-top">
                    <td className="py-2 pr-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                    <td className="py-2 pr-3 font-medium">{r.action}</td>
                    <td className="py-2 pr-3 text-muted-foreground">
                      {r.resource_type ?? "—"}
                      {r.resource_id && <div className="text-[10px]">{r.resource_id}</div>}
                    </td>
                    <td className="py-2 pr-3 text-muted-foreground text-xs">{r.user_id ?? "—"}</td>
                    <td className="py-2 text-xs text-muted-foreground max-w-[280px]">
                      {r.metadata ? <code className="break-all">{JSON.stringify(r.metadata)}</code> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminAudit;
