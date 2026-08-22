import { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Trash2, EyeOff, Eye, Star, StarOff, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { safeErrorMessage } from "@/lib/security";
import { Link } from "react-router-dom";
import { useCategories } from "@/hooks/useCategories";

type Article = {
  id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  category_id: string | null;
  published: boolean;
  featured: boolean;
  views_count: number;
  likes_count: number;
  created_at: string;
};

type StatusFilter = "all" | "published" | "drafts" | "featured";

const AdminArticles = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [categoryId, setCategoryId] = useState<string>("");
  const { toast } = useToast();
  const { data: categories = [] } = useCategories();

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("articles")
      .select("id,title,slug,author,category,category_id,published,featured,views_count,likes_count,created_at")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Load failed", description: safeErrorMessage(error), variant: "destructive" });
    setArticles((data as Article[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (status === "published" && !a.published) return false;
      if (status === "drafts" && a.published) return false;
      if (status === "featured" && !a.featured) return false;
      if (categoryId && a.category_id !== categoryId) return false;
      if (q && !a.title.toLowerCase().includes(q) && !a.author.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [articles, search, status, categoryId]);

  const togglePublish = async (a: Article) => {
    const { error } = await supabase.from("articles").update({ published: !a.published }).eq("id", a.id);
    if (error) return toast({ title: "Could not update", description: safeErrorMessage(error), variant: "destructive" });
    toast({ title: a.published ? "Unpublished" : "Published" });
    load();
  };

  const toggleFeature = async (a: Article) => {
    const { error } = await supabase.from("articles").update({ featured: !a.featured }).eq("id", a.id);
    if (error) return toast({ title: "Could not update", description: safeErrorMessage(error), variant: "destructive" });
    toast({ title: a.featured ? "Removed from featured" : "Marked as featured" });
    load();
  };

  const remove = async (a: Article) => {
    if (!confirm(`Delete "${a.title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("articles").delete().eq("id", a.id);
    if (error) return toast({ title: "Could not delete", description: safeErrorMessage(error), variant: "destructive" });
    toast({ title: "Deleted" });
    load();
  };

  return (
    <AdminLayout>
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-heading font-semibold">All articles</h2>
          <span className="text-xs text-muted-foreground">{filtered.length} of {articles.length}</span>
        </div>

        <div className="grid sm:grid-cols-3 gap-2">
          <Input
            placeholder="Search title or author"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="drafts">Drafts</option>
            <option value="featured">Featured</option>
          </select>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No articles match the current filters.</p>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((a) => (
              <li key={a.id} className="py-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link to={`/articles/${a.slug}`} className="font-medium hover:text-primary truncate">
                      {a.title}
                    </Link>
                    {a.featured && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 font-medium uppercase tracking-wide">
                        Featured
                      </span>
                    )}
                    {!a.published && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium uppercase tracking-wide">
                        Draft
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {a.author} • {a.category} • {new Date(a.created_at).toLocaleDateString()} •
                    {" "}{a.views_count} views • {a.likes_count} likes
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" asChild title="Open">
                    <Link to={`/articles/${a.slug}`}><ExternalLink className="h-4 w-4" /></Link>
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => toggleFeature(a)}
                    title={a.featured ? "Unfeature" : "Feature"}
                  >
                    {a.featured ? <StarOff className="h-4 w-4" /> : <Star className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => togglePublish(a)}
                    title={a.published ? "Unpublish" : "Publish"}
                  >
                    {a.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(a)} title="Delete">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminArticles;
