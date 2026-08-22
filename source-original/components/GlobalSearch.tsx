import { useState, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface Results {
  posts: { id: string; content: string }[];
  articles: { id: string; slug: string; title: string }[];
  profiles: { username: string; display_name: string }[];
}

const GlobalSearch = () => {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!q.trim()) { setResults(null); return; }
    const t = setTimeout(async () => {
      setLoading(true);
      const { data } = await supabase.functions.invoke("search-global", { method: "GET" as never } as never)
        .catch(() => ({ data: null }));
      // Edge function uses query param; fall back to direct fetch
      try {
        const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/search-global?q=${encodeURIComponent(q)}`;
        const r = await fetch(url, { headers: { Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` } });
        if (r.ok) setResults(await r.json());
      } catch { /* noop */ }
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          placeholder="Search posts, articles, people..."
          className="pl-9"
        />
      </div>
      {open && q && (
        <div className="absolute top-full mt-1 left-0 right-0 bg-popover border border-border rounded-md shadow-lg max-h-96 overflow-auto z-50">
          {loading && <div className="p-3 text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" /> Searching...</div>}
          {results && (
            <>
              {results.profiles?.length > 0 && <div className="p-2">
                <p className="text-xs font-semibold text-muted-foreground px-2">People</p>
                {results.profiles.map((p) => (
                  <Link key={p.username} to={`/profile/${p.username}`} className="block px-2 py-1 hover:bg-muted rounded text-sm">
                    {p.display_name} <span className="text-muted-foreground">@{p.username}</span>
                  </Link>
                ))}
              </div>}
              {results.articles?.length > 0 && <div className="p-2 border-t border-border">
                <p className="text-xs font-semibold text-muted-foreground px-2">Articles</p>
                {results.articles.map((a) => (
                  <Link key={a.id} to={`/articles/${a.slug}`} className="block px-2 py-1 hover:bg-muted rounded text-sm truncate">{a.title}</Link>
                ))}
              </div>}
              {results.posts?.length > 0 && <div className="p-2 border-t border-border">
                <p className="text-xs font-semibold text-muted-foreground px-2">Posts</p>
                {results.posts.map((p) => (
                  <Link key={p.id} to="/feed" className="block px-2 py-1 hover:bg-muted rounded text-sm truncate">{p.content.slice(0, 80)}</Link>
                ))}
              </div>}
              {!results.posts?.length && !results.articles?.length && !results.profiles?.length && !loading && (
                <p className="p-3 text-sm text-muted-foreground">No results</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
