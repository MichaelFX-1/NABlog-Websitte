import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import AdminLayout from "../../components/AdminLayout.js";
import { Loader2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../../integrations/supabase/client.js";
const AdminAudit = () => {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        (async () => {
            const { data } = await supabase
                .from("audit_logs")
                .select("*")
                .order("created_at", { ascending: false })
                .limit(200);
            setRows(data ?? []);
            setLoading(false);
        })();
    }, []);
    return (_jsx(AdminLayout, { children: _jsxs("div", { className: "glass-card p-5", children: [_jsx("h2", { className: "font-heading font-semibold mb-4", children: "Recent audit events (latest 200)" }), loading ? (_jsx("div", { className: "flex justify-center py-6", children: _jsx(Loader2, { className: "h-5 w-5 animate-spin text-primary" }) })) : rows.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No audit events recorded yet." })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "text-left text-muted-foreground border-b border-border", children: [_jsx("th", { className: "py-2 pr-3", children: "When" }), _jsx("th", { className: "py-2 pr-3", children: "Action" }), _jsx("th", { className: "py-2 pr-3", children: "Resource" }), _jsx("th", { className: "py-2 pr-3", children: "User" }), _jsx("th", { className: "py-2", children: "Metadata" })] }) }), _jsx("tbody", { children: rows.map((r) => (_jsxs("tr", { className: "border-b border-border/50 align-top", children: [_jsx("td", { className: "py-2 pr-3 whitespace-nowrap", children: new Date(r.created_at).toLocaleString() }), _jsx("td", { className: "py-2 pr-3 font-medium", children: r.action }), _jsxs("td", { className: "py-2 pr-3 text-muted-foreground", children: [r.resource_type ?? "—", r.resource_id && _jsx("div", { className: "text-[10px]", children: r.resource_id })] }), _jsx("td", { className: "py-2 pr-3 text-muted-foreground text-xs", children: r.user_id ?? "—" }), _jsx("td", { className: "py-2 text-xs text-muted-foreground max-w-[280px]", children: r.metadata ? _jsx("code", { className: "break-all", children: JSON.stringify(r.metadata) }) : "—" })] }, r.id))) })] }) }))] }) }));
};
export default AdminAudit;
