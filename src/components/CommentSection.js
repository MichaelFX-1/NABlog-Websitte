import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState, useRef } from "https://esm.sh/react@18.3.1?target=es2020";
import { useComments, useAddComment } from "../hooks/useComments.js";
import { useAuth } from "../contexts/AuthContext.js";
import UserBadge from "./UserBadge.js";
import UserAvatar from "./UserAvatar.js";
import ReactionBar from "./ReactionBar.js";
import { MessageSquare, Send, Loader2, ImagePlus, Reply } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useToast } from "../hooks/use-toast.js";
import { supabase } from "../integrations/supabase/client.js";
import { useQuery } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { sanitizePlain, safeErrorMessage } from "../lib/security.js";
const CommentSection = ({ articleId }) => {
    const { data: comments, isLoading } = useComments(articleId);
    const addComment = useAddComment();
    const { user, profile } = useAuth();
    const { toast } = useToast();
    const [content, setContent] = useState("");
    const [replyTo, setReplyTo] = useState(null);
    const [replyContent, setReplyContent] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const fileRef = useRef(null);
    // Fetch profiles for comment authors
    const authorIds = [...new Set(comments?.map((c) => c.user_id).filter(Boolean) || [])];
    const { data: profiles } = useQuery({
        queryKey: ["comment-profiles", authorIds],
        queryFn: async () => {
            if (authorIds.length === 0)
                return [];
            const { data } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role, bio, professional_title, organization").in("user_id", authorIds);
            return data || [];
        },
        enabled: authorIds.length > 0,
    });
    const getProfile = (userId) => profiles?.find((p) => p.user_id === userId);
    const handleSubmit = async (e, parentId) => {
        e.preventDefault();
        if (!user) {
            toast({ title: "Please sign in", description: "You need to be logged in to comment.", variant: "destructive" });
            return;
        }
        const text = parentId ? replyContent : content;
        if (!text.trim())
            return;
        let imageUrl;
        if (imageFile) {
            if (!imageFile.type.startsWith("image/") || imageFile.size > 5 * 1024 * 1024) {
                toast({ title: "Invalid image", description: "Image must be < 5MB.", variant: "destructive" });
                return;
            }
            const ext = (imageFile.name.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "");
            const path = `${user.id}/${Date.now()}.${ext}`;
            await supabase.storage.from("comment-images").upload(path, imageFile, { contentType: imageFile.type });
            const { data } = supabase.storage.from("comment-images").getPublicUrl(path);
            imageUrl = data.publicUrl;
        }
        addComment.mutate({
            article_id: articleId,
            author_name: profile?.display_name || "Anonymous",
            content: text,
            user_id: user.id,
            parent_id: parentId || undefined,
            image_url: imageUrl,
        }, {
            onSuccess: () => {
                toast({ title: "Comment posted!" });
                setContent("");
                setReplyContent("");
                setReplyTo(null);
                setImageFile(null);
            },
            onError: (err) => toast({ title: "Error", description: safeErrorMessage(err, "Failed to post comment."), variant: "destructive" }),
        });
    };
    // Build comment tree
    const rootComments = comments?.filter((c) => !c.parent_id) || [];
    const getReplies = (parentId) => comments?.filter((c) => c.parent_id === parentId) || [];
    const renderComment = (c, depth = 0) => {
        const authorProfile = getProfile(c.user_id);
        const replies = getReplies(c.id);
        return (_jsxs("div", { className: `${depth > 0 ? "ml-8 border-l-2 border-border pl-4" : ""}`, children: [_jsxs("div", { className: "glass-card p-4 mb-3", children: [_jsxs("div", { className: "flex items-center gap-2 mb-2", children: [_jsx(UserAvatar, { src: authorProfile?.avatar_url, alt: "", size: "sm" }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("span", { className: "font-medium text-sm", children: sanitizePlain(c.author_name) }), authorProfile && _jsx(UserBadge, { role: authorProfile.role ?? "user" })] }), _jsx("span", { className: "text-xs text-muted-foreground", children: new Date(c.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric" }) })] }), _jsx("p", { className: "text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap", children: sanitizePlain(c.content) }), c.image_url && c.image_url.startsWith("https://") && (_jsx("img", { src: c.image_url, alt: "", className: "mt-2 rounded-lg max-h-48 object-cover" })), _jsxs("div", { className: "mt-2 flex items-center gap-3", children: [_jsx(ReactionBar, { commentId: c.id }), user && (_jsxs("button", { onClick: () => setReplyTo(replyTo === c.id ? null : c.id), className: "inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors", children: [_jsx(Reply, { className: "h-3.5 w-3.5" }), " Reply"] }))] }), replyTo === c.id && (_jsxs("form", { onSubmit: (e) => handleSubmit(e, c.id), className: "mt-3 flex gap-2", children: [_jsx("input", { value: replyContent, onChange: (e) => setReplyContent(e.target.value), placeholder: "Write a reply...", className: "flex-1 px-3 py-2 rounded-lg border border-input bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none" }), _jsx("button", { type: "submit", className: "px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium", children: _jsx(Send, { className: "h-3.5 w-3.5" }) })] }))] }), replies.map((r) => renderComment(r, depth + 1))] }, c.id));
    };
    return (_jsxs("div", { className: "mt-12", children: [_jsxs("h3", { className: "text-xl font-heading font-bold mb-6 flex items-center gap-2", children: [_jsx(MessageSquare, { className: "h-5 w-5 text-primary" }), "Comments (", comments?.length ?? 0, ")"] }), user ? (_jsxs("form", { onSubmit: (e) => handleSubmit(e), className: "glass-card p-6 mb-8 space-y-4", children: [_jsx("h4", { className: "font-medium", children: "Leave a Comment" }), _jsx("textarea", { required: true, rows: 3, value: content, onChange: (e) => setContent(e.target.value), placeholder: "Share your thoughts...", className: "w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none" }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("input", { ref: fileRef, type: "file", accept: "image/*", onChange: (e) => setImageFile(e.target.files?.[0] || null), className: "hidden" }), _jsxs("button", { type: "button", onClick: () => fileRef.current?.click(), className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors", children: [_jsx(ImagePlus, { className: "h-4 w-4" }), " ", imageFile ? imageFile.name : "Add image"] }), _jsxs("button", { type: "submit", disabled: addComment.isPending, className: "ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors disabled:opacity-50", children: [addComment.isPending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : _jsx(Send, { className: "h-4 w-4" }), "Post Comment"] })] })] })) : (_jsx("div", { className: "glass-card p-6 mb-8 text-center", children: _jsxs("p", { className: "text-muted-foreground text-sm", children: [_jsx("a", { href: "/auth", className: "text-primary font-medium hover:underline", children: "Sign in" }), " to leave a comment"] }) })), isLoading && _jsx("p", { className: "text-muted-foreground text-sm", children: "Loading comments..." }), _jsx("div", { className: "space-y-3", children: rootComments.map((c) => renderComment(c)) })] }));
};
export default CommentSection;
