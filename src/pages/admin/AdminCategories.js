import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import AdminLayout from "../../components/AdminLayout.js";
import { Button } from "../../components/ui/button.js";
import { Input } from "../../components/ui/input.js";
import { Textarea } from "../../components/ui/textarea.js";
import { useToast } from "../../hooks/use-toast.js";
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from "../../hooks/useCategories.js";
import { safeErrorMessage } from "../../lib/security.js";
import { Loader2, Plus, Trash2, Pencil, Check, X } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { z } from "https://esm.sh/zod@4.3.6?target=es2020&deps=react@18.3.1";
const nameSchema = z.string().trim().min(2, "Name too short").max(80, "Name too long");
const descSchema = z.string().trim().max(400, "Description too long").optional();
const AdminCategories = () => {
    const { data: cats, isLoading } = useCategories();
    const create = useCreateCategory();
    const update = useUpdateCategory();
    const del = useDeleteCategory();
    const { toast } = useToast();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editDesc, setEditDesc] = useState("");
    const submit = async (e) => {
        e.preventDefault();
        const n = nameSchema.safeParse(name);
        const d = descSchema.safeParse(description || undefined);
        if (!n.success)
            return toast({ title: "Invalid name", description: n.error.issues[0].message, variant: "destructive" });
        if (!d.success)
            return toast({ title: "Invalid description", description: d.error.issues[0].message, variant: "destructive" });
        try {
            await create.mutateAsync({ name: n.data, description: d.data });
            setName("");
            setDescription("");
            toast({ title: "Category added" });
        }
        catch (e) {
            toast({ title: "Could not add", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    const startEdit = (c) => {
        setEditingId(c.id);
        setEditName(c.name);
        setEditDesc(c.description ?? "");
    };
    const saveEdit = async (id) => {
        const n = nameSchema.safeParse(editName);
        if (!n.success)
            return toast({ title: "Invalid name", description: n.error.issues[0].message, variant: "destructive" });
        try {
            await update.mutateAsync({ id, name: n.data, description: editDesc });
            setEditingId(null);
            toast({ title: "Saved" });
        }
        catch (e) {
            toast({ title: "Could not save", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    const remove = async (id) => {
        if (!confirm("Delete this category?"))
            return;
        try {
            await del.mutateAsync(id);
            toast({ title: "Deleted" });
        }
        catch (e) {
            toast({ title: "Could not delete", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    return (_jsxs(AdminLayout, { children: [_jsxs("form", { onSubmit: submit, className: "glass-card p-5 space-y-3 mb-6", children: [_jsx("h2", { className: "font-heading font-semibold", children: "Add category" }), _jsx(Input, { placeholder: "Name (e.g. Sports Arbitration)", value: name, onChange: (e) => setName(e.target.value), maxLength: 80 }), _jsx(Textarea, { placeholder: "Optional description", value: description, onChange: (e) => setDescription(e.target.value), rows: 2, maxLength: 400 }), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { type: "submit", disabled: create.isPending, children: create.isPending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : _jsxs(_Fragment, { children: [_jsx(Plus, { className: "h-4 w-4 mr-1" }), " Add"] }) }) })] }), _jsxs("div", { className: "glass-card p-5", children: [_jsx("h2", { className: "font-heading font-semibold mb-4", children: "All categories" }), isLoading ? (_jsx("div", { className: "flex justify-center py-6", children: _jsx(Loader2, { className: "h-5 w-5 animate-spin text-primary" }) })) : (cats?.length ?? 0) === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No categories yet." })) : (_jsx("ul", { className: "divide-y divide-border", children: cats.map((c) => (_jsxs("li", { className: "py-3 flex items-start gap-3", children: [_jsx("div", { className: "flex-1 min-w-0", children: editingId === c.id ? (_jsxs("div", { className: "space-y-2", children: [_jsx(Input, { value: editName, onChange: (e) => setEditName(e.target.value), maxLength: 80 }), _jsx(Textarea, { value: editDesc, onChange: (e) => setEditDesc(e.target.value), rows: 2, maxLength: 400 })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "font-medium", children: c.name }), _jsxs("div", { className: "text-xs text-muted-foreground", children: ["/", c.slug] }), c.description && _jsx("div", { className: "text-sm mt-1", children: c.description })] })) }), _jsx("div", { className: "flex gap-1", children: editingId === c.id ? (_jsxs(_Fragment, { children: [_jsx(Button, { size: "icon", variant: "ghost", onClick: () => saveEdit(c.id), disabled: update.isPending, children: _jsx(Check, { className: "h-4 w-4" }) }), _jsx(Button, { size: "icon", variant: "ghost", onClick: () => setEditingId(null), children: _jsx(X, { className: "h-4 w-4" }) })] })) : (_jsxs(_Fragment, { children: [_jsx(Button, { size: "icon", variant: "ghost", onClick: () => startEdit(c), children: _jsx(Pencil, { className: "h-4 w-4" }) }), _jsx(Button, { size: "icon", variant: "ghost", onClick: () => remove(c.id), disabled: del.isPending, children: _jsx(Trash2, { className: "h-4 w-4 text-destructive" }) })] })) })] }, c.id))) }))] })] }));
};
export default AdminCategories;
