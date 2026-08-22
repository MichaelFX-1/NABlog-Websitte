import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from "./ui/dialog.js";
import { Button } from "./ui/button.js";
import { Textarea } from "./ui/textarea.js";
import { ImagePlus, Loader2, X, Pencil, FileText } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useAuth } from "../contexts/AuthContext.js";
import { useCreatePost } from "../hooks/usePosts.js";
import { useToast } from "../hooks/use-toast.js";
import { safeErrorMessage } from "../lib/security.js";
import { useNavigate } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { cn } from "../lib/utils.js";
/**
 * Create-post modal. Two types are supported: a short "post" and a longer
 * "article". Both are available to every authenticated user — no role gates.
 */
const PostComposer = ({ open, onOpenChange }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();
    const createPost = useCreatePost();
    const [type, setType] = useState("post");
    const [content, setContent] = useState("");
    const [files, setFiles] = useState([]);
    const max = type === "article" ? 40000 : 10000;
    const remaining = max - content.length;
    const MAX_IMAGES = 10;
    const reset = () => {
        setContent("");
        setFiles([]);
        setType("post");
    };
    const addFiles = (incoming) => {
        if (!incoming)
            return;
        const next = [...files];
        for (const f of Array.from(incoming)) {
            if (next.length >= MAX_IMAGES)
                break;
            next.push(f);
        }
        setFiles(next);
    };
    const removeFile = (i) => setFiles(files.filter((_, idx) => idx !== i));
    const submit = async () => {
        if (!user)
            return;
        try {
            await createPost.mutateAsync({
                authorId: user.id,
                content,
                type,
                files,
            });
            toast({ title: "Posted!" });
            reset();
            onOpenChange(false);
        }
        catch (e) {
            toast({ title: "Could not post", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    const TypeButton = ({ value, label, icon: Icon, }) => (_jsxs("button", { type: "button", onClick: () => setType(value), className: cn("flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm border transition-colors", type === value
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-background text-foreground hover:bg-secondary border-border"), children: [_jsx(Icon, { className: "h-4 w-4" }), " ", label] }));
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { className: "sm:max-w-lg", children: [_jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: "Create a post" }), _jsx(DialogDescription, { children: "Share a short update or write an article." })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(TypeButton, { value: "post", label: "Post", icon: Pencil }), _jsx(TypeButton, { value: "article", label: "Article", icon: FileText })] }), type === "article" && (_jsxs("div", { className: "text-xs text-muted-foreground bg-secondary/60 rounded-md p-3", children: ["For long-form articles with rich formatting, use the", " ", _jsx("button", { type: "button", className: "text-primary font-medium hover:underline", onClick: () => {
                                onOpenChange(false);
                                navigate("/compose");
                            }, children: "full article editor \u2192" })] })), _jsx(Textarea, { value: content, onChange: (e) => setContent(e.target.value), placeholder: type === "article" ? "Write a short article..." : "What's happening?", rows: 5, maxLength: max }), _jsx("div", { className: "flex justify-between items-center text-xs", children: _jsxs("span", { className: cn("text-muted-foreground", remaining < 100 && "text-destructive"), children: [remaining, " characters left"] }) }), files.length > 0 && (_jsx("div", { className: "grid grid-cols-3 gap-2", children: files.map((f, i) => (_jsxs("div", { className: "relative aspect-square rounded-md overflow-hidden bg-muted", children: [_jsx("img", { src: URL.createObjectURL(f), alt: "", className: "w-full h-full object-cover" }), _jsx("button", { type: "button", onClick: () => removeFile(i), className: "absolute top-1 right-1 w-6 h-6 rounded-full bg-background/80 backdrop-blur flex items-center justify-center", "aria-label": "Remove image", children: _jsx(X, { className: "h-3.5 w-3.5" }) })] }, i))) })), _jsxs("div", { className: "flex items-center justify-between pt-2", children: [_jsxs("label", { className: cn("inline-flex items-center gap-1.5 text-sm cursor-pointer text-primary hover:opacity-80", files.length >= MAX_IMAGES && "opacity-40 cursor-not-allowed"), children: [_jsx(ImagePlus, { className: "h-4 w-4" }), _jsx("span", { children: files.length === 0
                                        ? "Add images (up to 10)"
                                        : `${files.length}/${MAX_IMAGES} images` }), _jsx("input", { type: "file", accept: "image/*", multiple: true, className: "hidden", disabled: files.length >= MAX_IMAGES, onChange: (e) => {
                                        addFiles(e.target.files);
                                        e.currentTarget.value = "";
                                    } })] }), _jsx(Button, { onClick: submit, disabled: createPost.isPending || !content.trim(), children: createPost.isPending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : "Post" })] })] }) }));
};
export default PostComposer;
