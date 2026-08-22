import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import UserBadge from "@/components/UserBadge";
import ReactionBar from "@/components/ReactionBar";
import { useArticle, useArticles } from "@/hooks/useArticles";
import CommentSection from "@/components/CommentSection";
import ShareButtons from "@/components/ShareButtons";
import NewsletterSection from "@/components/NewsletterSection";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/lib/sessionId";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, Calendar, User, Eye, Repeat2, Loader2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import StorageImage from "@/components/StorageImage";
import UserAvatar from "@/components/UserAvatar";

const ArticleDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: article, isLoading } = useArticle(slug || "");
  const { data: related } = useArticles(article?.category);
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const canDelete = !!user && !!article && (user.id === article.user_id || isAdmin);

  const onDelete = async () => {
    if (!article) return;
    if (!confirm("Delete this article? This cannot be undone.")) return;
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
      const { data } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role, bio, professional_title, organization").eq("user_id", article!.user_id!).single();
      return data;
    },
    enabled: !!article?.user_id,
  });

  // Track view
  useEffect(() => {
    if (!article?.id) return;
    const sessionId = getSessionId();
    supabase.from("article_views").insert({
      article_id: article.id,
      session_id: sessionId,
      user_id: user?.id || null,
    }).then(() => {}); // Ignore duplicate errors
  }, [article?.id, user?.id]);

  // Repost mutation
  const repost = useMutation({
    mutationFn: async () => {
      if (!user) { toast({ title: "Please sign in", variant: "destructive" }); return; }
      const { data: existing } = await supabase.from("reposts").select("id").eq("user_id", user.id).eq("article_id", article!.id).maybeSingle();
      if (existing) {
        await supabase.from("reposts").delete().eq("id", existing.id);
        toast({ title: "Repost removed" });
      } else {
        await supabase.from("reposts").insert({ user_id: user.id, article_id: article!.id });
        toast({ title: "Reposted!", description: "This article appears on your profile." });
      }
    },
  });

  if (isLoading) {
    return <Layout><div className="flex items-center justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></Layout>;
  }

  if (!article) {
    return <Layout><div className="container mx-auto px-4 py-20 text-center"><h1 className="text-2xl font-heading font-bold mb-4">Article Not Found</h1><Link to="/articles" className="text-primary hover:underline">← Back to Articles</Link></div></Layout>;
  }

  const relatedArticles = related?.filter((a) => a.id !== article.id).slice(0, 3);
  const articleUrl = window.location.href;

  return (
    <Layout>
      {/* Article Header */}
      <section className="py-12 bg-secondary/30 border-b border-border">
        <div className="container mx-auto px-4">
          <Link to="/articles" className="inline-flex items-center gap-1 text-primary text-sm mb-6 hover:gap-2 transition-all">
            <ArrowLeft className="h-4 w-4" /> Back to Articles
          </Link>
          {article.image && (
            <div className="mb-6 rounded-2xl overflow-hidden bg-muted/30 flex justify-center">
              <StorageImage
                src={article.image}
                bucketHint="article-images"
                alt={article.title}
                className="max-h-[640px] w-auto max-w-full h-auto object-contain"
              />
            </div>
          )}
          {canDelete && (
            <div className="mb-4">
              <button
                onClick={onDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-destructive/40 text-destructive text-sm hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" /> Delete article
              </button>
            </div>
          )}
          <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
            {article.category}
          </span>
          <h1 className="text-3xl md:text-4xl font-heading font-bold leading-tight mb-4">{article.title}</h1>
          <p className="text-muted-foreground text-lg mb-6">{article.excerpt}</p>
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            {authorProfile ? (
              <Link to={`/profile/${authorProfile.username}`} className="flex items-center gap-2 hover:text-primary transition-colors">
                <UserAvatar src={authorProfile.avatar_url} alt="" size="sm" />
                <span className="font-medium">{authorProfile.display_name}</span>
                <UserBadge role={authorProfile.role as "arbitrator" | "user"} />
                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary/10 text-primary">Creator</span>
              </Link>
            ) : (
              <span className="flex items-center gap-1"><User className="h-4 w-4" /> {article.author}</span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(article.created_at).toLocaleDateString("en-NG", { year: "numeric", month: "long", day: "numeric" })}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4" /> {article.views_count} views
            </span>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="prose prose-lg max-w-none">
              {article.content.split("\n\n").map((paragraph, i) => {
                if (paragraph.startsWith("## ")) {
                  return <h2 key={i} className="text-2xl font-heading font-bold mt-10 mb-4 text-foreground">{paragraph.replace("## ", "")}</h2>;
                }
                if (paragraph.startsWith("### ")) {
                  return <h3 key={i} className="text-xl font-heading font-semibold mt-8 mb-3 text-foreground">{paragraph.replace("### ", "")}</h3>;
                }
                return <p key={i} className="text-muted-foreground leading-relaxed mb-4">{paragraph}</p>;
              })}
            </div>

            {/* Reactions, Repost & Share */}
            <div className="mt-10 pt-6 border-t border-border space-y-4">
              <ReactionBar articleId={article.id} />
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => repost.mutate()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:border-primary hover:text-primary transition-colors text-sm"
                >
                  <Repeat2 className="h-4 w-4" /> Repost
                </button>
                <ShareButtons title={article.title} url={articleUrl} />
              </div>
            </div>

            {/* Comments */}
            <CommentSection articleId={article.id} />
          </div>
        </div>
      </section>

      {/* Related Articles */}
      {relatedArticles && relatedArticles.length > 0 && (
        <section className="py-12 bg-secondary/30 border-t border-border">
          <div className="container mx-auto px-4">
            <h3 className="text-xl font-heading font-bold mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((a) => (
                <Link key={a.id} to={`/articles/${a.slug}`} className="glass-card hover-lift p-6 group block">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-2">{a.category}</span>
                  <h4 className="font-heading font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">{a.title}</h4>
                  <p className="text-muted-foreground text-sm line-clamp-2">{a.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <NewsletterSection />
    </Layout>
  );
};

export default ArticleDetail;
