import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import AdminLayout from "../../components/AdminLayout.js";
import { Button } from "../../components/ui/button.js";
import { Input } from "../../components/ui/input.js";
import { Loader2, ShieldPlus, ShieldMinus } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../../integrations/supabase/client.js";
import { useToast } from "../../hooks/use-toast.js";
import { safeErrorMessage } from "../../lib/security.js";
const AdminRoles = () => {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const { toast } = useToast();
    const load = async () => {
        setLoading(true);
        const { data: roles } = await supabase
            .from("user_roles")
            .select("user_id, role");
        const ids = Array.from(new Set((roles ?? []).map((r) => r.user_id)));
        if (ids.length === 0) {
            setRows([]);
            setLoading(false);
            return;
        }
        const { data: profiles } = await supabase
            .from("profiles")
            .select("user_id, username, display_name")
            .in("user_id", ids);
        const map = new Map();
        (profiles ?? []).forEach((p) => map.set(p.user_id, { user_id: p.user_id, username: p.username, display_name: p.display_name, roles: [] }));
        (roles ?? []).forEach((r) => {
            const row = map.get(r.user_id);
            if (row)
                row.roles.push(r.role);
        });
        setRows(Array.from(map.values()).sort((a, b) => a.display_name.localeCompare(b.display_name)));
        setLoading(false);
    };
    useEffect(() => { load(); }, []);
    const grant = async (userId, role) => {
        const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
        if (error)
            return toast({ title: "Could not grant", description: safeErrorMessage(error), variant: "destructive" });
        toast({ title: `Granted ${role}` });
        load();
    };
    const revoke = async (userId, role) => {
        if (role === "admin" && !confirm("Revoke admin role?"))
            return;
        const { error } = await supabase
            .from("user_roles")
            .delete()
            .eq("user_id", userId)
            .eq("role", role);
        if (error)
            return toast({ title: "Could not revoke", description: safeErrorMessage(error), variant: "destructive" });
        toast({ title: `Revoked ${role}` });
        load();
    };
    const filtered = rows.filter((r) => !search ||
        r.username.toLowerCase().includes(search.toLowerCase()) ||
        r.display_name.toLowerCase().includes(search.toLowerCase()));
    return (_jsxs(AdminLayout, { children: [_jsx("div", { className: "glass-card p-5 mb-4", children: _jsx(Input, { placeholder: "Search by username or display name\u2026", value: search, onChange: (e) => setSearch(e.target.value) }) }), _jsxs("div", { className: "glass-card p-5", children: [_jsx("h2", { className: "font-heading font-semibold mb-4", children: "Users with roles" }), loading ? (_jsx("div", { className: "flex justify-center py-6", children: _jsx(Loader2, { className: "h-5 w-5 animate-spin text-primary" }) })) : filtered.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No matching users." })) : (_jsx("ul", { className: "divide-y divide-border", children: filtered.map((r) => (_jsxs("li", { className: "py-3 flex items-center gap-3 flex-wrap", children: [_jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("div", { className: "font-medium", children: r.display_name }), _jsxs("div", { className: "text-xs text-muted-foreground", children: ["@", r.username] }), _jsx("div", { className: "flex gap-1 mt-1 flex-wrap", children: r.roles.map((role) => (_jsx("span", { className: "px-2 py-0.5 text-[10px] rounded bg-primary/10 text-primary uppercase", children: role }, role))) })] }), _jsx("div", { className: "flex gap-2", children: ["arbitrator", "admin"].map((role) => r.roles.includes(role) ? (_jsxs(Button, { size: "sm", variant: "outline", onClick: () => revoke(r.user_id, role), children: [_jsx(ShieldMinus, { className: "h-3 w-3 mr-1" }), " Revoke ", role] }, role)) : (_jsxs(Button, { size: "sm", variant: "outline", onClick: () => grant(r.user_id, role), children: [_jsx(ShieldPlus, { className: "h-3 w-3 mr-1" }), " Grant ", role] }, role))) })] }, r.user_id))) })), _jsx("p", { className: "text-xs text-muted-foreground mt-4", children: "Only users who already exist in the system appear here. New users without any role are not listed because role-less profiles are managed via signup defaults." })] })] }));
};
export default AdminRoles;
