import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useRef, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { Button } from "./ui/button.js";
import { Loader2, Paperclip, Upload, Trash2, FileText, ImageIcon, ExternalLink } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useCaseFiles, useUploadCaseFile, useDeleteCaseFile, getCaseFileUrl, } from "../hooks/useCaseFiles.js";
import { useToast } from "../hooks/use-toast.js";
import { useAuth } from "../contexts/AuthContext.js";
import { safeErrorMessage } from "../lib/security.js";
const formatSize = (bytes) => {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};
const CaseFileSection = ({ caseId }) => {
    const fileInput = useRef(null);
    const { user, isAdmin } = useAuth();
    const { toast } = useToast();
    const { data: files, isLoading } = useCaseFiles(caseId);
    const upload = useUploadCaseFile();
    const remove = useDeleteCaseFile();
    const [openingId, setOpeningId] = useState(null);
    const handleSelect = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file)
            return;
        try {
            await upload.mutateAsync({ caseId, file });
            toast({ title: "File attached" });
        }
        catch (err) {
            toast({ title: "Upload failed", description: safeErrorMessage(err), variant: "destructive" });
        }
    };
    const open = async (f) => {
        setOpeningId(f.id);
        try {
            const url = await getCaseFileUrl(f.file_path);
            if (!url)
                throw new Error("Could not generate download link");
            window.open(url, "_blank", "noopener,noreferrer");
        }
        catch (err) {
            toast({ title: "Could not open", description: safeErrorMessage(err), variant: "destructive" });
        }
        finally {
            setOpeningId(null);
        }
    };
    const onDelete = async (f) => {
        if (!confirm(`Delete "${f.name}"?`))
            return;
        try {
            await remove.mutateAsync(f);
            toast({ title: "File removed" });
        }
        catch (err) {
            toast({ title: "Delete failed", description: safeErrorMessage(err), variant: "destructive" });
        }
    };
    return (_jsxs("div", { className: "border-t border-border pt-6 mt-6", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Paperclip, { className: "h-4 w-4 text-primary" }), _jsx("h2", { className: "font-heading font-semibold", children: "Attachments" }), _jsxs("span", { className: "text-xs text-muted-foreground", children: ["(", files?.length ?? 0, ")"] })] }), _jsx(Button, { size: "sm", onClick: () => fileInput.current?.click(), disabled: upload.isPending, children: upload.isPending ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin" })) : (_jsxs(_Fragment, { children: [_jsx(Upload, { className: "h-4 w-4" }), " Upload file"] })) }), _jsx("input", { ref: fileInput, type: "file", className: "hidden", accept: "image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt", onChange: handleSelect })] }), isLoading ? (_jsx("div", { className: "flex justify-center py-6", children: _jsx(Loader2, { className: "h-5 w-5 animate-spin text-muted-foreground" }) })) : (files?.length ?? 0) === 0 ? (_jsx("p", { className: "text-sm text-muted-foreground text-center py-6", children: "No files yet. Attach images or documents (max 25MB)." })) : (_jsx("ul", { className: "space-y-2", children: files.map((f) => {
                    const isImage = f.mime_type.startsWith("image/");
                    const canDelete = !!user && (f.uploaded_by === user.id || isAdmin);
                    return (_jsxs("li", { className: "flex items-center gap-3 rounded-lg border border-border bg-card/50 p-3", children: [_jsx("div", { className: "w-9 h-9 rounded bg-primary/10 text-primary flex items-center justify-center shrink-0", children: isImage ? _jsx(ImageIcon, { className: "h-4 w-4" }) : _jsx(FileText, { className: "h-4 w-4" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("div", { className: "text-sm font-medium truncate", children: f.name }), _jsxs("div", { className: "text-xs text-muted-foreground", children: [formatSize(f.file_size), " \u2022 ", new Date(f.created_at).toLocaleString()] })] }), _jsx(Button, { size: "sm", variant: "ghost", onClick: () => open(f), disabled: openingId === f.id, children: openingId === f.id ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin" })) : (_jsx(ExternalLink, { className: "h-4 w-4" })) }), canDelete && (_jsx(Button, { size: "sm", variant: "ghost", onClick: () => onDelete(f), disabled: remove.isPending, "aria-label": "Delete file", children: _jsx(Trash2, { className: "h-4 w-4 text-destructive" }) }))] }, f.id));
                }) }))] }));
};
export default CaseFileSection;
