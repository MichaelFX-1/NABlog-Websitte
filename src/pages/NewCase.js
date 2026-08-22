import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { useNavigate } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Textarea } from "../components/ui/textarea.js";
import { useCreateCase } from "../hooks/useCases.js";
import { useToast } from "../hooks/use-toast.js";
import { caseSchema, safeErrorMessage } from "../lib/security.js";
import { Loader2, Briefcase } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const NewCase = () => {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const navigate = useNavigate();
    const { toast } = useToast();
    const createCase = useCreateCase();
    const handleSubmit = async (e) => {
        e.preventDefault();
        const parsed = caseSchema.safeParse({ title, description });
        if (!parsed.success) {
            toast({
                title: "Check the form",
                description: parsed.error.issues[0].message,
                variant: "destructive",
            });
            return;
        }
        try {
            const created = await createCase.mutateAsync(parsed.data);
            toast({ title: "Case filed", description: "An arbitrator will review it shortly." });
            navigate(`/cases/${created.id}`);
        }
        catch (e) {
            toast({ title: "Could not file case", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    return (_jsx(Layout, { children: _jsx("section", { className: "py-16 bg-background", children: _jsxs("div", { className: "container mx-auto px-4 max-w-2xl", children: [_jsxs("div", { className: "flex items-center gap-3 mb-6", children: [_jsx("div", { className: "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center", children: _jsx(Briefcase, { className: "h-5 w-5 text-primary" }) }), _jsxs("div", { children: [_jsx("h1", { className: "font-heading font-bold text-2xl", children: "File a new case" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Provide a clear title and a detailed description." })] })] }), _jsxs("form", { onSubmit: handleSubmit, className: "glass-card p-6 space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium block mb-2", children: "Title" }), _jsx(Input, { value: title, onChange: (e) => setTitle(e.target.value), placeholder: "Brief summary of the dispute", maxLength: 300, required: true })] }), _jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium block mb-2", children: "Description" }), _jsx(Textarea, { value: description, onChange: (e) => setDescription(e.target.value), placeholder: "Describe the parties, the dispute, the relief sought, and any relevant background.", rows: 10, maxLength: 20000, required: true }), _jsxs("p", { className: "text-xs text-muted-foreground mt-1", children: [description.length, " / 20000 characters"] })] }), _jsxs("div", { className: "flex gap-3 justify-end", children: [_jsx(Button, { type: "button", variant: "outline", onClick: () => navigate("/cases"), children: "Cancel" }), _jsx(Button, { type: "submit", disabled: createCase.isPending, children: createCase.isPending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : "File case" })] })] })] }) }) }));
};
export default NewCase;
