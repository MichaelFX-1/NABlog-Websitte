import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import UserBadge from "@/components/UserBadge";
import ReactionBar from "@/components/ReactionBar";
import ShareButtons from "@/components/ShareButtons";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Calendar, User, Eye, MessageSquare, Repeat2, Loader2, Clock } from "lucide-react";
import PostList from "@/components/PostList";
import StorageImage from "@/components/StorageImage";
import UserAvatar from "@/components/UserAvatar";

const formatTimeAgo = (date: string) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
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
      let followedIds: string[] = [];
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
          : Promise.resolve({ data: [] as any[] }),
        supabase.from("articles").select("*").eq("published", true)
          .eq("category", "arbitration").gte("created_at", sevenDaysAgo)
          .order("views_count", { ascending: false }).limit(10),
        supabase.from("articles").select("*").eq("published", true)
          .order("created_at", { ascending: false }).limit(20),
      ]);

      const seen = new Set<string>();
      const merged: any[] = [];
      const tag = (rows: any[] | null | undefined, source: string) =>
        (rows || []).forEach((a) => {
          if (seen.has(a.id)) return;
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
      if (authorIds.length === 0) return [];
      const { data } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role, bio, professional_title, organization").in("user_id", authorIds as string[]);
      return data || [];
    },
    enabled: authorIds.length > 0,
  });

  const getProfile = (userId: string | null) => profiles?.find((p) => p.user_id === userId);

  const { data: commentCounts } = useQuery({
    queryKey: ["comment-counts", feedArticles?.map((a) => a.id)],
    queryFn: async () => {
      const ids = feedArticles?.map((a) => a.id) || [];
      const { data } = await supabase.from("comments").select("article_id").in("article_id", ids);
      const counts: Record<string, number> = {};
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
      const counts: Record<string, number> = {};
      data?.forEach((r) => { counts[r.article_id] = (counts[r.article_id] || 0) + 1; });
      return counts;
    },
    enabled: !!feedArticles && feedArticles.length > 0,
  });

  // User's reposts
  const { data: userReposts } = useQuery({
    queryKey: ["user-reposts", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("reposts").select("article_id").eq("user_id", user!.id);
      return new Set(data?.map((r) => r.article_id) || []);
    },
    enabled: !!user,
  });

  const toggleRepost = useMutation({
    mutationFn: async (articleId: string) => {
      if (!user) { toast({ title: "Please sign in", variant: "destructive" }); return; }
      const isReposted = userReposts?.has(articleId);
      if (isReposted) {
        await supabase.from("reposts").delete().eq("user_id", user.id).eq("article_id", articleId);
        toast({ title: "Repost removed" });
      } else {
        await supabase.from("reposts").insert({ user_id: user.id, article_id: articleId });
        toast({ title: "Reposted!", description: "This article now appears on your profile." });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["repost-counts"] });
      qc.invalidateQueries({ queryKey: ["user-reposts"] });
    },
  });

  return (
    <Layout>
      <section className="py-8 bg-background min-h-screen">
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-2xl font-heading font-bold mb-2">Your Feed</h1>
          <p className="text-muted-foreground text-sm mb-6">Latest posts, articles, and arbitration updates</p>

          {/* Real-time community posts */}
          <div className="mb-10">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Community posts</h2>
            <PostList emptyMessage="No community posts yet — be the first to share!" />
          </div>

          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Articles</h2>

          {isLoading && (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          )}

          <div className="space-y-6">
            {feedArticles?.map((article) => {
              const authorProfile = getProfile(article.user_id);
              const isReposted = userReposts?.has(article.id);
              return (
                <article key={article.id} className="glass-card overflow-hidden">
                  {/* Author header */}
                  <div className="p-4 pb-0 flex items-center gap-3">
                    <Link to={authorProfile ? `/profile/${authorProfile.username}` : "#"} className="flex-shrink-0">
                      <UserAvatar src={authorProfile?.avatar_url} alt="" size="md" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <Link to={authorProfile ? `/profile/${authorProfile.username}` : "#"} className="font-medium text-sm hover:underline truncate">
                          {authorProfile?.display_name || article.author}
                        </Link>
                        {authorProfile && <UserBadge role={authorProfile.role as "arbitrator" | "user"} />}
                        {article.user_id && (
                          <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary">Creator</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {formatTimeAgo(article.created_at)}
                        <span>·</span>
                        <span className="text-primary">{article.category}</span>
                        {(article as any)._source && (
                          <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-secondary text-muted-foreground capitalize">
                            {(article as any)._source}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Content - Twitter/X-style preview */}
                  <div className="p-4">
                    <Link to={`/articles/${article.slug}`} className="block">
                      <h2 className="font-heading font-bold text-xl leading-snug mb-1 hover:text-primary transition-colors">
                        {article.title.length > 110 ? article.title.slice(0, 110).trimEnd() + "…" : article.title}
                      </h2>
                    </Link>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {article.excerpt && article.excerpt.length > 220
                        ? article.excerpt.slice(0, 220).trimEnd() + "… "
                        : (article.excerpt ?? "") + " "}
                      <Link to={`/articles/${article.slug}`} className="text-primary font-medium hover:underline">
                        Read more
                      </Link>
                    </p>
                  </div>

                  {article.image && (
                    <Link to={`/articles/${article.slug}`} className="block bg-muted/30 flex justify-center overflow-hidden">
                      <StorageImage
                        src={article.image}
                        bucketHint="article-images"
                        alt=""
                        loading="lazy"
                        className="max-h-[600px] w-auto max-w-full h-auto object-contain"
                      />
                    </Link>
                  )}

                  {/* Engagement */}
                  <div className="p-4 pt-3 border-t border-border space-y-3">
                    <ReactionBar articleId={article.id} />
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {article.views_count}</span>
                      <Link to={`/articles/${article.slug}`} className="flex items-center gap-1 hover:text-primary">
                        <MessageSquare className="h-3.5 w-3.5" /> {commentCounts?.[article.id] || 0}
                      </Link>
                      <button
                        onClick={() => toggleRepost.mutate(article.id)}
                        className={`flex items-center gap-1 transition-colors ${isReposted ? "text-primary font-medium" : "hover:text-primary"}`}
                      >
                        <Repeat2 className="h-3.5 w-3.5" /> {repostCounts?.[article.id] || 0}
                      </button>
                      <ShareButtons title={article.title} url={`${window.location.origin}/articles/${article.slug}`} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {feedArticles?.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">Your feed is empty. Follow some arbitrators to see their articles!</p>
              <Link to="/articles" className="text-primary font-medium hover:underline">Browse Articles →</Link>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Feed;
