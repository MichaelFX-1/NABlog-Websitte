import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import UserBadge from "../components/UserBadge.js";
import ReactionBar from "../components/ReactionBar.js";
import ShareButtons from "../components/ShareButtons.js";
import { useAuth } from "../contexts/AuthContext.js";
import { supabase } from "../integrations/supabase/client.js";
import { useQuery, useMutation, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { useToast } from "../hooks/use-toast.js";
import { Eye, MessageSquare, Repeat2, Loader2, Clock } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import PostList from "../components/PostList.js";
import StorageImage from "../components/StorageImage.js";
import UserAvatar from "../components/UserAvatar.js";
const formatTimeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60)
        return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)
        return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
};
const Feed = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const qc = useQueryClient();
    const { data: feedArticles, isLoading } = useQuery({
        queryKey: ["feed", user?.id],
        queryFn: async () => {
            let followedIds = [];
            if (user) {
                const { data: follows } = await supabase
                    .from("follows").select("following_id").eq("follower_id", user.id);
                followedIds = follows?.map((f) => f.following_id) || [];
            }
            const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
            const [followedQ, trendingQ, latestQ] = await Promise.all([
                followedIds.length
                    ? supabase.from("articles").select("*").eq("published", true)
                        .in("user_id", followedIds).order("created_at", { ascending: false }).limit(20)
                    : Promise.resolve({ data: [] }),
                supabase.from("articles").select("*").eq("published", true)
                    .eq("category", "arbitration").gte("created_at", sevenDaysAgo)
                    .order("views_count", { ascending: false }).limit(10),
                supabase.from("articles").select("*").eq("published", true)
                    .order("created_at", { ascending: false }).limit(20),
            ]);
            const seen = new Set();
            const merged = [];
            const tag = (rows, source) => (rows || []).forEach((a) => {
                if (seen.has(a.id))
                    return;
                seen.add(a.id);
                merged.push({ ...a, _source: source });
            });
            tag(followedQ.data, "followed");
            tag(trendingQ.data, "trending");
            tag(latestQ.data, "latest");
            return merged.slice(0, 30);
        },
    });
    const authorIds = [...new Set(feedArticles?.map((a) => a.user_id).filter(Boolean) || [])];
    const { data: profiles } = useQuery({
        queryKey: ["profiles-batch", authorIds],
        queryFn: async () => {
            if (authorIds.length === 0)
                return [];
            const { data } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role, bio, professional_title, organization").in("user_id", authorIds);
            return data || [];
        },
        enabled: authorIds.length > 0,
    });
    const getProfile = (userId) => profiles?.find((p) => p.user_id === userId);
    const { data: commentCounts } = useQuery({
        queryKey: ["comment-counts", feedArticles?.map((a) => a.id)],
        queryFn: async () => {
            const ids = feedArticles?.map((a) => a.id) || [];
            const { data } = await supabase.from("comments").select("article_id").in("article_id", ids);
            const counts = {};
            data?.forEach((c) => { counts[c.article_id] = (counts[c.article_id] || 0) + 1; });
            return counts;
        },
        enabled: !!feedArticles && feedArticles.length > 0,
    });
    // Repost counts
    const { data: repostCounts } = useQuery({
        queryKey: ["repost-counts", feedArticles?.map((a) => a.id)],
        queryFn: async () => {
            const ids = feedArticles?.map((a) => a.id) || [];
            const { data } = await supabase.from("reposts").select("article_id").in("article_id", ids);
            const counts = {};
            data?.forEach((r) => { counts[r.article_id] = (counts[r.article_id] || 0) + 1; });
            return counts;
        },
        enabled: !!feedArticles && feedArticles.length > 0,
    });
    // User's reposts
    const { data: userReposts } = useQuery({
        queryKey: ["user-reposts", user?.id],
        queryFn: async () => {
            const { data } = await supabase.from("reposts").select("article_id").eq("user_id", user.id);
            return new Set(data?.map((r) => r.article_id) || []);
        },
        enabled: !!user,
    });
    const toggleRepost = useMutation({
        mutationFn: async (articleId) => {
            if (!user) {
                toast({ title: "Please sign in", variant: "destructive" });
                return;
            }
            const isReposted = userReposts?.has(articleId);
            if (isReposted) {
                await supabase.from("reposts").delete().eq("user_id", user.id).eq("article_id", articleId);
                toast({ title: "Repost removed" });
            }
            else {
                await supabase.from("reposts").insert({ user_id: user.id, article_id: articleId });
                toast({ title: "Reposted!", description: "This article now appears on your profile." });
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["repost-counts"] });
            qc.invalidateQueries({ queryKey: ["user-reposts"] });
        },
    });
    return (_jsx(Layout, { children: _jsx("section", { className: "py-8 bg-background min-h-screen", children: _jsxs("div", { className: "container mx-auto px-4 max-w-2xl", children: [_jsx("h1", { className: "text-2xl font-heading font-bold mb-2", children: "Your Feed" }), _jsx("p", { className: "text-muted-foreground text-sm mb-6", children: "Latest posts, articles, and arbitration updates" }), _jsxs("div", { className: "mb-10", children: [_jsx("h2", { className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3", children: "Community posts" }), _jsx(PostList, { emptyMessage: "No community posts yet \u2014 be the first to share!" })] }), _jsx("h2", { className: "text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3", children: "Articles" }), isLoading && (_jsx("div", { className: "flex justify-center py-12", children: _jsx(Loader2, { className: "h-8 w-8 animate-spin text-primary" }) })), _jsx("div", { className: "space-y-6", children: feedArticles?.map((article) => {
                            const authorProfile = getProfile(article.user_id);
                            const isReposted = userReposts?.has(article.id);
                            return (_jsxs("article", { className: "glass-card overflow-hidden", children: [_jsxs("div", { className: "p-4 pb-0 flex items-center gap-3", children: [_jsx(Link, { to: authorProfile ? `/profile/${authorProfile.username}` : "#", className: "flex-shrink-0", children: _jsx(UserAvatar, { src: authorProfile?.avatar_url, alt: "", size: "md" }) }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx(Link, { to: authorProfile ? `/profile/${authorProfile.username}` : "#", className: "font-medium text-sm hover:underline truncate", children: authorProfile?.display_name || article.author }), authorProfile && _jsx(UserBadge, { role: authorProfile.role }), article.user_id && (_jsx("span", { className: "ml-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary", children: "Creator" }))] }), _jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [_jsx(Clock, { className: "h-3 w-3" }), formatTimeAgo(article.created_at), _jsx("span", { children: "\u00B7" }), _jsx("span", { className: "text-primary", children: article.category }), article._source && (_jsx("span", { className: "ml-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-secondary text-muted-foreground capitalize", children: article._source }))] })] })] }), _jsxs("div", { className: "p-4", children: [_jsx(Link, { to: `/articles/${article.slug}`, className: "block", children: _jsx("h2", { className: "font-heading font-bold text-xl leading-snug mb-1 hover:text-primary transition-colors", children: article.title.length > 110 ? article.title.slice(0, 110).trimEnd() + "…" : article.title }) }), _jsxs("p", { className: "text-muted-foreground text-sm leading-relaxed", children: [article.excerpt && article.excerpt.length > 220
                                                        ? article.excerpt.slice(0, 220).trimEnd() + "… "
                                                        : (article.excerpt ?? "") + " ", _jsx(Link, { to: `/articles/${article.slug}`, className: "text-primary font-medium hover:underline", children: "Read more" })] })] }), article.image && (_jsx(Link, { to: `/articles/${article.slug}`, className: "block bg-muted/30 flex justify-center overflow-hidden", children: _jsx(StorageImage, { src: article.image, bucketHint: "article-images", alt: "", loading: "lazy", className: "max-h-[600px] w-auto max-w-full h-auto object-contain" }) })), _jsxs("div", { className: "p-4 pt-3 border-t border-border space-y-3", children: [_jsx(ReactionBar, { articleId: article.id }), _jsxs("div", { className: "flex items-center gap-4 text-xs text-muted-foreground", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Eye, { className: "h-3.5 w-3.5" }), " ", article.views_count] }), _jsxs(Link, { to: `/articles/${article.slug}`, className: "flex items-center gap-1 hover:text-primary", children: [_jsx(MessageSquare, { className: "h-3.5 w-3.5" }), " ", commentCounts?.[article.id] || 0] }), _jsxs("button", { onClick: () => toggleRepost.mutate(article.id), className: `flex items-center gap-1 transition-colors ${isReposted ? "text-primary font-medium" : "hover:text-primary"}`, children: [_jsx(Repeat2, { className: "h-3.5 w-3.5" }), " ", repostCounts?.[article.id] || 0] }), _jsx(ShareButtons, { title: article.title, url: `${window.location.origin}/articles/${article.slug}` })] })] })] }, article.id));
                        }) }), feedArticles?.length === 0 && !isLoading && (_jsxs("div", { className: "text-center py-12", children: [_jsx("p", { className: "text-muted-foreground mb-4", children: "Your feed is empty. Follow some arbitrators to see their articles!" }), _jsx(Link, { to: "/articles", className: "text-primary font-medium hover:underline", children: "Browse Articles \u2192" })] }))] }) }) }));
};
export default Feed;
