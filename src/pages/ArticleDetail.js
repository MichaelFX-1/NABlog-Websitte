import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect } from "https://esm.sh/react@18.3.1?target=es2020";
import { useParams, Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import { useAuth } from "../contexts/AuthContext.js";
import UserBadge from "../components/UserBadge.js";
import ReactionBar from "../components/ReactionBar.js";
import { useArticle, useArticles } from "../hooks/useArticles.js";
import CommentSection from "../components/CommentSection.js";
import ShareButtons from "../components/ShareButtons.js";
import NewsletterSection from "../components/NewsletterSection.js";
import { supabase } from "../integrations/supabase/client.js";
import { getSessionId } from "../lib/sessionId.js";
import { useQuery, useMutation } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { ArrowLeft, Calendar, User, Eye, Repeat2, Loader2, Trash2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useToast } from "../hooks/use-toast.js";
import { useNavigate } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import StorageImage from "../components/StorageImage.js";
import UserAvatar from "../components/UserAvatar.js";
const ArticleDetail = () => {
    const { slug } = useParams();
    const { data: article, isLoading } = useArticle(slug || "");
    const { data: related } = useArticles(article?.category);
    const { user, isAdmin } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();
    const canDelete = !!user && !!article && (user.id === article.user_id || isAdmin);
    const onDelete = async () => {
        if (!article)
            return;
        if (!confirm("Delete this article? This cannot be undone."))
            return;
        const { error } = await supabase.from("articles").delete().eq("id", article.id);
        if (error) {
            toast({ title: "Delete failed", description: error.message, variant: "destructive" });
            return;
        }
        toast({ title: "Article deleted" });
        navigate("/articles");
    };
    // Fetch author profile
    const { data: authorProfile } = useQuery({
        queryKey: ["profile-by-uid", article?.user_id],
        queryFn: async () => {
            const { data } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role, bio, professional_title, organization").eq("user_id", article.user_id).single();
            return data;
        },
        enabled: !!article?.user_id,
    });
    // Track view
    useEffect(() => {
        if (!article?.id)
            return;
        const sessionId = getSessionId();
        supabase.from("article_views").insert({
            article_id: article.id,
            session_id: sessionId,
            user_id: user?.id || null,
        }).then(() => { }); // Ignore duplicate errors
    }, [article?.id, user?.id]);
    // Repost mutation
    const repost = useMutation({
        mutationFn: async () => {
            if (!user) {
                toast({ title: "Please sign in", variant: "destructive" });
                return;
            }
            const { data: existing } = await supabase.from("reposts").select("id").eq("user_id", user.id).eq("article_id", article.id).maybeSingle();
            if (existing) {
                await supabase.from("reposts").delete().eq("id", existing.id);
                toast({ title: "Repost removed" });
            }
            else {
                await supabase.from("reposts").insert({ user_id: user.id, article_id: article.id });
                toast({ title: "Reposted!", description: "This article appears on your profile." });
            }
        },
    });
    if (isLoading) {
        return _jsx(Layout, { children: _jsx("div", { className: "flex items-center justify-center py-32", children: _jsx(Loader2, { className: "h-8 w-8 animate-spin text-primary" }) }) });
    }
    if (!article) {
        return _jsx(Layout, { children: _jsxs("div", { className: "container mx-auto px-4 py-20 text-center", children: [_jsx("h1", { className: "text-2xl font-heading font-bold mb-4", children: "Article Not Found" }), _jsx(Link, { to: "/articles", className: "text-primary hover:underline", children: "\u2190 Back to Articles" })] }) });
    }
    const relatedArticles = related?.filter((a) => a.id !== article.id).slice(0, 3);
    const articleUrl = window.location.href;
    return (_jsxs(Layout, { children: [_jsx("section", { className: "py-12 bg-secondary/30 border-b border-border", children: _jsxs("div", { className: "container mx-auto px-4", children: [_jsxs(Link, { to: "/articles", className: "inline-flex items-center gap-1 text-primary text-sm mb-6 hover:gap-2 transition-all", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Back to Articles"] }), article.image && (_jsx("div", { className: "mb-6 rounded-2xl overflow-hidden bg-muted/30 flex justify-center", children: _jsx(StorageImage, { src: article.image, bucketHint: "article-images", alt: article.title, className: "max-h-[640px] w-auto max-w-full h-auto object-contain" }) })), canDelete && (_jsx("div", { className: "mb-4", children: _jsxs("button", { onClick: onDelete, className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-destructive/40 text-destructive text-sm hover:bg-destructive/10", children: [_jsx(Trash2, { className: "h-4 w-4" }), " Delete article"] }) })), _jsx("span", { className: "inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4", children: article.category }), _jsx("h1", { className: "text-3xl md:text-4xl font-heading font-bold leading-tight mb-4", children: article.title }), _jsx("p", { className: "text-muted-foreground text-lg mb-6", children: article.excerpt }), _jsxs("div", { className: "flex flex-wrap items-center gap-6 text-sm text-muted-foreground", children: [authorProfile ? (_jsxs(Link, { to: `/profile/${authorProfile.username}`, className: "flex items-center gap-2 hover:text-primary transition-colors", children: [_jsx(UserAvatar, { src: authorProfile.avatar_url, alt: "", size: "sm" }), _jsx("span", { className: "font-medium", children: authorProfile.display_name }), _jsx(UserBadge, { role: authorProfile.role }), _jsx("span", { className: "px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary", children: "Creator" })] })) : (_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(User, { className: "h-4 w-4" }), " ", article.author] })), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Calendar, { className: "h-4 w-4" }), new Date(article.created_at).toLocaleDateString("en-NG", { year: "numeric", month: "long", day: "numeric" })] }), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Eye, { className: "h-4 w-4" }), " ", article.views_count, " views"] })] })] }) }), _jsx("section", { className: "py-12 bg-background", children: _jsx("div", { className: "container mx-auto px-4", children: _jsxs("div", { className: "max-w-3xl mx-auto", children: [_jsx("div", { className: "prose prose-lg max-w-none", children: article.content.split("\n\n").map((paragraph, i) => {
                                    if (paragraph.startsWith("## ")) {
                                        return _jsx("h2", { className: "text-2xl font-heading font-bold mt-10 mb-4 text-foreground", children: paragraph.replace("## ", "") }, i);
                                    }
                                    if (paragraph.startsWith("### ")) {
                                        return _jsx("h3", { className: "text-xl font-heading font-semibold mt-8 mb-3 text-foreground", children: paragraph.replace("### ", "") }, i);
                                    }
                                    return _jsx("p", { className: "text-muted-foreground leading-relaxed mb-4", children: paragraph }, i);
                                }) }), _jsxs("div", { className: "mt-10 pt-6 border-t border-border space-y-4", children: [_jsx(ReactionBar, { articleId: article.id }), _jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [_jsxs("button", { onClick: () => repost.mutate(), className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors text-sm", children: [_jsx(Repeat2, { className: "h-4 w-4" }), " Repost"] }), _jsx(ShareButtons, { title: article.title, url: articleUrl })] })] }), _jsx(CommentSection, { articleId: article.id })] }) }) }), relatedArticles && relatedArticles.length > 0 && (_jsx("section", { className: "py-12 bg-secondary/30 border-t border-border", children: _jsxs("div", { className: "container mx-auto px-4", children: [_jsx("h3", { className: "text-xl font-heading font-bold mb-6", children: "Related Articles" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: relatedArticles.map((a) => (_jsxs(Link, { to: `/articles/${a.slug}`, className: "glass-card hover-lift p-6 group block", children: [_jsx("span", { className: "inline-block px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-2", children: a.category }), _jsx("h4", { className: "font-heading font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2", children: a.title }), _jsx("p", { className: "text-muted-foreground text-sm line-clamp-2", children: a.excerpt })] }, a.id))) })] }) })), _jsx(NewsletterSection, {})] }));
};
export default ArticleDetail;
