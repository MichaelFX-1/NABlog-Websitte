import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useMemo, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import AdminLayout from "../../components/AdminLayout.js";
import { Button } from "../../components/ui/button.js";
import { Input } from "../../components/ui/input.js";
import { Textarea } from "../../components/ui/textarea.js";
import { Loader2, Trash2, Upload, FileText, Image as ImageIcon, ExternalLink } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useCategories } from "../../hooks/useCategories.js";
import { materialPublicUrl, useCategoryMaterials, useDeleteMaterial, useUploadMaterial, } from "../../hooks/useCategoryMaterials.js";
import { useToast } from "../../hooks/use-toast.js";
import { useAuth } from "../../contexts/AuthContext.js";
import { safeErrorMessage } from "../../lib/security.js";
const formatBytes = (n) => {
    if (n < 1024)
        return `${n} B`;
    if (n < 1024 * 1024)
        return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / 1024 / 1024).toFixed(1)} MB`;
};
const AdminMaterials = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const { data: categories = [], isLoading: catsLoading } = useCategories();
    const [categoryId, setCategoryId] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const activeCategoryId = categoryId || categories[0]?.id || "";
    const { data: materials = [], isLoading } = useCategoryMaterials(activeCategoryId);
    const uploadMut = useUploadMaterial();
    const deleteMut = useDeleteMaterial();
    const activeCategory = useMemo(() => categories.find((c) => c.id === activeCategoryId), [categories, activeCategoryId]);
    const reset = () => {
        setName("");
        setDescription("");
        setFile(null);
        const input = document.getElementById("material-file");
        if (input)
            input.value = "";
    };
    const submit = async (e) => {
        e.preventDefault();
        if (!user || !activeCategoryId || !file || !name.trim()) {
            toast({ title: "Missing fields", description: "Pick a category, name, and file.", variant: "destructive" });
            return;
        }
        try {
            await uploadMut.mutateAsync({
                categoryId: activeCategoryId,
                name: name.trim(),
                description: description.trim() || undefined,
                file,
                uploadedBy: user.id,
            });
            toast({ title: "Uploaded" });
            reset();
        }
        catch (err) {
            toast({ title: "Upload failed", description: safeErrorMessage(err), variant: "destructive" });
        }
    };
    const remove = async (m) => {
        if (!confirm(`Delete "${m.name}"?`))
            return;
        try {
            await deleteMut.mutateAsync(m);
            toast({ title: "Deleted" });
        }
        catch (err) {
            toast({ title: "Delete failed", description: safeErrorMessage(err), variant: "destructive" });
        }
    };
    return (_jsx(AdminLayout, { children: _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "glass-card p-5", children: [_jsx("h2", { className: "font-heading font-semibold mb-4", children: "Upload arbitrator material" }), catsLoading ? (_jsx("div", { className: "flex justify-center py-6", children: _jsx(Loader2, { className: "h-5 w-5 animate-spin text-primary" }) })) : categories.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "Create a category first." })) : (_jsxs("form", { onSubmit: submit, className: "space-y-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium block mb-1", children: "Category" }), _jsx("select", { value: activeCategoryId, onChange: (e) => setCategoryId(e.target.value), className: "w-full h-10 rounded-md border border-input bg-background px-3 text-sm", children: categories.map((c) => (_jsx("option", { value: c.id, children: c.name }, c.id))) })] }), _jsx(Input, { placeholder: "Title (e.g. Model Arbitration Clause 2024)", value: name, onChange: (e) => setName(e.target.value), maxLength: 150, required: true }), _jsx(Textarea, { placeholder: "Short description (optional)", value: description, onChange: (e) => setDescription(e.target.value), maxLength: 500, rows: 2 }), _jsx(Input, { id: "material-file", type: "file", accept: "application/pdf,image/png,image/jpeg,image/webp,image/gif", onChange: (e) => setFile(e.target.files?.[0] ?? null), required: true }), _jsx("p", { className: "text-xs text-muted-foreground", children: "PDF or image. Max 25 MB." }), _jsx(Button, { type: "submit", disabled: uploadMut.isPending, children: uploadMut.isPending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : _jsxs(_Fragment, { children: [_jsx(Upload, { className: "h-4 w-4 mr-1" }), " Upload"] }) })] }))] }), _jsxs("div", { className: "glass-card p-5", children: [_jsxs("h2", { className: "font-heading font-semibold mb-4", children: ["Materials in ", activeCategory?.name ?? "—"] }), isLoading ? (_jsx("div", { className: "flex justify-center py-6", children: _jsx(Loader2, { className: "h-5 w-5 animate-spin text-primary" }) })) : materials.length === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground", children: "No materials uploaded for this category yet." })) : (_jsx("ul", { className: "divide-y divide-border", children: materials.map((m) => {
                                const isImage = m.mime_type.startsWith("image/");
                                const Icon = isImage ? ImageIcon : FileText;
                                return (_jsxs("li", { className: "py-3 flex items-start gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-md bg-secondary flex items-center justify-center shrink-0", children: _jsx(Icon, { className: "h-5 w-5 text-primary" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: "font-medium truncate", children: m.name }), m.description && _jsx("p", { className: "text-xs text-muted-foreground line-clamp-2", children: m.description }), _jsxs("p", { className: "text-xs text-muted-foreground mt-0.5", children: [formatBytes(m.file_size), " \u2022 ", new Date(m.created_at).toLocaleDateString()] })] }), _jsxs("div", { className: "flex gap-1", children: [_jsx("a", { href: materialPublicUrl(m.file_path), target: "_blank", rel: "noopener noreferrer", className: "inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-secondary", title: "Open", children: _jsx(ExternalLink, { className: "h-4 w-4" }) }), _jsx(Button, { size: "icon", variant: "ghost", onClick: () => remove(m), disabled: deleteMut.isPending, children: _jsx(Trash2, { className: "h-4 w-4 text-destructive" }) })] })] }, m.id));
                            }) }))] })] }) }));
};
export default AdminMaterials;
