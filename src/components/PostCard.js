import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { Heart, MessageSquare, Repeat2, Trash2, FileText, Pencil } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useAuth } from "../contexts/AuthContext.js";
import { useDeletePost, useTogglePostLike, useTogglePostRepost, } from "../hooks/usePosts.js";
import UserBadge from "./UserBadge.js";
import UserAvatar from "./UserAvatar.js";
import ImageGallery from "./ImageGallery.js";
import TruncatedText from "./TruncatedText.js";
import { useToast } from "../hooks/use-toast.js";
import { safeErrorMessage } from "../lib/security.js";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import PostCommentSection from "./PostCommentSection.js";
import { cn } from "../lib/utils.js";
const formatTimeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)
        return "just now";
    if (mins < 60)
        return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)
        return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days < 30)
        return `${days}d`;
    return new Date(date).toLocaleDateString();
};
const typeMeta = {
    post: { label: "Post", icon: Pencil, cls: "bg-secondary text-muted-foreground" },
    article: { label: "Article", icon: FileText, cls: "bg-primary/10 text-primary" },
};
const PostCard = ({ post, author, likes, reposts, comments, liked, reposted }) => {
    const { user, isAdmin } = useAuth();
    const { toast } = useToast();
    const [showComments, setShowComments] = useState(false);
    const likeMut = useTogglePostLike();
    const repostMut = useTogglePostRepost();
    const deleteMut = useDeletePost();
    const tm = typeMeta[post.type];
    const TIcon = tm.icon;
    const canDelete = !!user && (user.id === post.author_id || isAdmin);
    const onLike = () => {
        if (!user) {
            toast({ title: "Sign in to like posts", variant: "destructive" });
            return;
        }
        likeMut.mutate({ postId: post.id, userId: user.id, liked }, { onError: (e) => toast({ title: "Action failed", description: safeErrorMessage(e), variant: "destructive" }) });
    };
    const onRepost = () => {
        if (!user) {
            toast({ title: "Sign in to repost", variant: "destructive" });
            return;
        }
        repostMut.mutate({ postId: post.id, userId: user.id, reposted }, { onError: (e) => toast({ title: "Action failed", description: safeErrorMessage(e), variant: "destructive" }) });
    };
    const onDelete = async () => {
        if (!confirm("Delete this post?"))
            return;
        try {
            await deleteMut.mutateAsync(post.id);
            toast({ title: "Post deleted" });
        }
        catch (e) {
            toast({ title: "Delete failed", description: safeErrorMessage(e), variant: "destructive" });
        }
    };
    const onShare = async () => {
        const url = `${window.location.origin}/profile/${author?.username ?? ""}#post-${post.id}`;
        try {
            await navigator.clipboard.writeText(url);
            toast({ title: "Link copied" });
        }
        catch {
            toast({ title: "Could not copy link", variant: "destructive" });
        }
    };
    return (_jsxs("article", { id: `post-${post.id}`, className: "glass-card overflow-hidden", children: [_jsxs("div", { className: "p-4 flex items-start gap-3", children: [_jsx(Link, { to: author ? `/profile/${author.username}` : "#", className: "flex-shrink-0", children: _jsx(UserAvatar, { src: author?.avatar_url, alt: author?.display_name ?? "", size: "md" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsx(Link, { to: author ? `/profile/${author.username}` : "#", className: "font-medium text-sm hover:underline truncate", children: author?.display_name ?? "Unknown" }), author && _jsx(UserBadge, { role: author.role === "admin" ? "arbitrator" : author.role }), _jsx("span", { className: "text-xs text-muted-foreground", children: "\u00B7" }), _jsx("span", { className: "text-xs text-muted-foreground", children: formatTimeAgo(post.created_at) }), _jsxs("span", { className: cn("ml-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium", tm.cls), children: [_jsx(TIcon, { className: "h-3 w-3" }), " ", tm.label] })] }), author && _jsxs("p", { className: "text-xs text-muted-foreground", children: ["@", author.username] }), _jsx(TruncatedText, { text: post.content, limit: post.type === "article" ? 240 : 280, className: "mt-2 block text-sm" }), (() => {
                                const imgs = (post.media_urls && post.media_urls.length > 0)
                                    ? post.media_urls
                                    : (post.media_url ? [post.media_url] : []);
                                if (imgs.length === 0)
                                    return null;
                                return (_jsx("div", { className: "mt-3", children: _jsx(ImageGallery, { images: imgs, bucketHint: "post-images" }) }));
                            })()] }), canDelete && (_jsx("button", { type: "button", onClick: onDelete, className: "p-1.5 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive", title: "Delete", children: _jsx(Trash2, { className: "h-4 w-4" }) }))] }), _jsxs("div", { className: "px-4 pb-3 flex items-center gap-5 text-xs text-muted-foreground border-t border-border pt-3", children: [_jsxs("button", { type: "button", onClick: onLike, className: cn("inline-flex items-center gap-1 hover:text-primary", liked && "text-primary font-medium"), children: [_jsx(Heart, { className: cn("h-3.5 w-3.5", liked && "fill-current") }), " ", likes] }), _jsxs("button", { type: "button", onClick: () => setShowComments((v) => !v), className: "inline-flex items-center gap-1 hover:text-primary", children: [_jsx(MessageSquare, { className: "h-3.5 w-3.5" }), " ", comments] }), _jsxs("button", { type: "button", onClick: onRepost, className: cn("inline-flex items-center gap-1 hover:text-primary", reposted && "text-primary font-medium"), children: [_jsx(Repeat2, { className: "h-3.5 w-3.5" }), " ", reposts] }), _jsx("button", { type: "button", onClick: onShare, className: "ml-auto text-xs hover:text-primary", children: "Share" })] }), showComments && (_jsx("div", { className: "border-t border-border px-4 py-3", children: _jsx(PostCommentSection, { postId: post.id }) }))] }));
};
export default PostCard;
