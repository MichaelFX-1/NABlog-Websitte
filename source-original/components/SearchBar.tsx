import { useState } from "react";
import { Search, X } from "lucide-react";
import { useSearchArticles } from "@/hooks/useArticles";
import { Link } from "react-router-dom";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const { data: results } = useSearchArticles(query);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2 text-foreground hover:text-primary transition-colors"
        aria-label="Search"
      >
        <Search className="h-5 w-5" />
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 md:w-96 bg-card border border-border rounded-xl shadow-xl z-50 animate-fade-up">
          <div className="flex items-center border-b border-border px-4 py-3">
            <Search className="h-4 w-4 text-muted-foreground mr-2" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, cases, topics..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button onClick={() => { setOpen(false); setQuery(""); }}>
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {query.length < 2 && (
              <p className="p-4 text-sm text-muted-foreground">Type at least 2 characters to search...</p>
            )}
            {results && results.length === 0 && (
              <p className="p-4 text-sm text-muted-foreground">No results found for "{query}"</p>
            )}
            {results?.map((article) => (
              <Link
                key={article.id}
                to={`/articles/${article.slug}`}
                onClick={() => { setOpen(false); setQuery(""); }}
                className="block px-4 py-3 hover:bg-secondary/50 transition-colors border-b border-border last:border-0"
              >
                <span className="inline-block px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-1">
                  {article.category}
                </span>
                <h4 className="text-sm font-medium line-clamp-1">{article.title}</h4>
                <p className="text-xs text-muted-foreground line-clamp-1">{article.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
