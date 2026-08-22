import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import AdminLayout from "../../components/AdminLayout.js";
import { supabase } from "../../integrations/supabase/client.js";
import { Loader2, FileText, Tags, Users, Briefcase } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const Card = ({ icon: Icon, label, value }) => (_jsxs("div", { className: "glass-card p-5", children: [_jsxs("div", { className: "flex items-center gap-3 mb-2", children: [_jsx("div", { className: "w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center", children: _jsx(Icon, { className: "h-4 w-4 text-primary" }) }), _jsx("span", { className: "text-sm text-muted-foreground", children: label })] }), _jsx("div", { className: "font-heading text-2xl font-bold", children: value })] }));
const AdminOverview = () => {
    const [counts, setCounts] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        (async () => {
            const [articles, categories, cases, roles] = await Promise.all([
                supabase.from("articles").select("id", { count: "exact", head: true }),
                supabase.from("categories").select("id", { count: "exact", head: true }),
                supabase.from("cases").select("id", { count: "exact", head: true }),
                supabase.from("user_roles").select("id", { count: "exact", head: true }).in("role", ["arbitrator", "admin"]),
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
        return (_jsx(AdminLayout, { children: _jsx("div", { className: "flex justify-center py-12", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) }) }));
    }
    return (_jsxs(AdminLayout, { children: [_jsxs("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsx(Card, { icon: FileText, label: "Articles", value: counts.articles }), _jsx(Card, { icon: Tags, label: "Categories", value: counts.categories }), _jsx(Card, { icon: Briefcase, label: "Cases", value: counts.cases }), _jsx(Card, { icon: Users, label: "Arbitrators", value: counts.arbitrators })] }), _jsxs("div", { className: "glass-card p-6 mt-6", children: [_jsx("h2", { className: "font-heading font-semibold mb-2", children: "Security model" }), _jsxs("ul", { className: "text-sm text-muted-foreground space-y-1 list-disc pl-5", children: [_jsxs("li", { children: ["All tables enforce Row-Level Security; admin powers come from the ", _jsx("code", { children: "user_roles" }), " table."] }), _jsx("li", { children: "Articles can only be published by verified arbitrators." }), _jsx("li", { children: "Cases are visible only to the parties and admins." }), _jsx("li", { children: "Phone OTPs and rate limits are service-role only \u2014 never readable from the client." })] })] })] }));
};
export default AdminOverview;
