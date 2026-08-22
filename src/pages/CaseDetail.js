import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useParams, useNavigate, Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import { useCase, useUpdateCase } from "../hooks/useCases.js";
import { useAuth } from "../contexts/AuthContext.js";
import { Button } from "../components/ui/button.js";
import { Loader2, ArrowLeft, Briefcase } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useToast } from "../hooks/use-toast.js";
import { safeErrorMessage } from "../lib/security.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "../components/ui/select.js";
import CaseFileSection from "../components/CaseFileSection.js";
const STATUS_OPTIONS = [
    { value: "open", label: "Open" },
    { value: "in_review", label: "In Review" },
    { value: "resolved", label: "Resolved" },
    { value: "closed", label: "Closed" },
];
const CaseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { user, isArbitrator, isAdmin } = useAuth();
    const { data: c, isLoading } = useCase(id);
    const updateCase = useUpdateCase();
    if (isLoading) {
        return (_jsx(Layout, { children: _jsx("div", { className: "flex justify-center py-24", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) }) }));
    }
    if (!c) {
        return (_jsx(Layout, { children: _jsxs("div", { className: "container mx-auto px-4 py-24 text-center", children: [_jsx("p", { className: "text-muted-foreground mb-4", children: "Case not found or you don't have access." }), _jsx(Button, { asChild: true, variant: "outline", children: _jsx(Link, { to: "/cases", children: "Back to cases" }) })] }) }));
    }
    const canManage = !!user && ((isArbitrator && c.assigned_to === user.id) || isAdmin);
    const canSelfAssign = !!user && isArbitrator && !c.assigned_to;
    const setStatus = async (status) => {
        try {
            await updateCase.mutateAsync({ id: c.id, status });
            toast({ title: "Case updated" });
        }
        catch (e) {
            toast({ title: "Update failed", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    const claimCase = async () => {
        if (!user)
            return;
        try {
            await updateCase.mutateAsync({ id: c.id, assigned_to: user.id, status: "in_review" });
            toast({ title: "Case assigned to you" });
        }
        catch (e) {
            toast({ title: "Could not claim", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    return (_jsx(Layout, { children: _jsx("section", { className: "py-12 bg-background", children: _jsxs("div", { className: "container mx-auto px-4 max-w-3xl", children: [_jsxs("button", { onClick: () => navigate("/cases"), className: "text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-6", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Back to cases"] }), _jsxs("div", { className: "glass-card p-8", children: [_jsxs("div", { className: "flex items-start gap-4 mb-6", children: [_jsx("div", { className: "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0", children: _jsx(Briefcase, { className: "h-5 w-5 text-primary" }) }), _jsxs("div", { className: "flex-1", children: [_jsx("h1", { className: "font-heading font-bold text-2xl mb-2", children: c.title }), _jsxs("div", { className: "flex flex-wrap gap-2 text-xs text-muted-foreground", children: [_jsx("span", { className: "px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium", children: STATUS_OPTIONS.find((s) => s.value === c.status)?.label ?? c.status }), _jsxs("span", { children: ["Filed ", new Date(c.created_at).toLocaleString()] }), _jsx("span", { children: c.assigned_to ? "Assigned" : "Awaiting assignment" })] })] })] }), _jsx("div", { className: "prose prose-sm max-w-none mb-6", children: _jsx("p", { className: "whitespace-pre-wrap leading-relaxed", children: c.description }) }), (canManage || canSelfAssign) && (_jsxs("div", { className: "border-t border-border pt-4 flex flex-wrap gap-3 items-center", children: [canSelfAssign && (_jsx(Button, { onClick: claimCase, disabled: updateCase.isPending, children: "Claim this case" })), canManage && (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm text-muted-foreground", children: "Status:" }), _jsxs(Select, { value: c.status, onValueChange: (v) => setStatus(v), children: [_jsx(SelectTrigger, { className: "w-40", children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { children: STATUS_OPTIONS.map((s) => (_jsx(SelectItem, { value: s.value, children: s.label }, s.value))) })] })] }))] })), _jsx(CaseFileSection, { caseId: c.id })] })] }) }) }));
};
export default CaseDetail;
