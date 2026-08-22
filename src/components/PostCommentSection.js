import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useMemo, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { useAddPostComment, usePostComments } from "../hooks/usePosts.js";
import { useAuth } from "../contexts/AuthContext.js";
import { Button } from "./ui/button.js";
import { Textarea } from "./ui/textarea.js";
import { Loader2, MessageSquare } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useToast } from "../hooks/use-toast.js";
import { safeErrorMessage } from "../lib/security.js";
import { cn } from "../lib/utils.js";
const buildTree = (rows) => {
    const map = new Map();
    rows.forEach((r) => map.set(r.id, { ...r, children: [] }));
    const roots = [];
    map.forEach((node) => {
        if (node.parent_id && map.has(node.parent_id)) {
            map.get(node.parent_id).children.push(node);
        }
        else {
            roots.push(node);
        }
    });
    return roots;
};
const Reply = ({ node, onReply, depth, }) => (_jsxs("div", { className: cn("py-2", depth > 0 && "pl-3 border-l border-border ml-1"), children: [_jsx("p", { className: "text-xs text-muted-foreground", children: new Date(node.created_at).toLocaleString() }), _jsx("p", { className: "text-sm whitespace-pre-wrap", children: node.content }), _jsx("button", { onClick: () => onReply(node.id), className: "text-xs text-primary hover:underline mt-1", children: "Reply" }), node.children.map((c) => (_jsx(Reply, { node: c, onReply: onReply, depth: depth + 1 }, c.id)))] }));
const PostCommentSection = ({ postId }) => {
    const { user } = useAuth();
    const { toast } = useToast();
    const { data: comments = [], isLoading } = usePostComments(postId);
    const addComment = useAddPostComment();
    const [content, setContent] = useState("");
    const [parentId, setParentId] = useState(null);
    const tree = useMemo(() => buildTree(comments), [comments]);
    const submit = async () => {
        if (!user) {
            toast({ title: "Sign in to comment", variant: "destructive" });
            return;
        }
        try {
            await addComment.mutateAsync({ postId, userId: user.id, content, parentId });
            setContent("");
            setParentId(null);
        }
        catch (e) {
            toast({ title: "Could not comment", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm font-medium", children: [_jsx(MessageSquare, { className: "h-4 w-4" }), " Comments"] }), user ? (_jsxs("div", { className: "space-y-2", children: [parentId && (_jsxs("p", { className: "text-xs text-muted-foreground", children: ["Replying to a comment.", " ", _jsx("button", { onClick: () => setParentId(null), className: "text-primary hover:underline", children: "Cancel" })] })), _jsx(Textarea, { value: content, onChange: (e) => setContent(e.target.value), placeholder: "Add a comment...", rows: 2, maxLength: 2000 }), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { size: "sm", onClick: submit, disabled: addComment.isPending || !content.trim(), children: addComment.isPending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : "Comment" }) })] })) : (_jsx("p", { className: "text-xs text-muted-foreground", children: "Sign in to add a comment." })), isLoading ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin text-primary" })) : tree.length === 0 ? (_jsx("p", { className: "text-xs text-muted-foreground", children: "No comments yet." })) : (_jsx("div", { className: "divide-y divide-border", children: tree.map((n) => (_jsx(Reply, { node: n, onReply: (id) => setParentId(id), depth: 0 }, n.id))) }))] }));
};
export default PostCommentSection;
