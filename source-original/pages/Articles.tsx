import { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import NewsletterSection from "@/components/NewsletterSection";
import StorageImage from "@/components/StorageImage";
import { useArticles } from "@/hooks/useArticles";
import { Calendar, User, Eye, Loader2 } from "lucide-react";

const categories = [
  "All",
  "Arbitration Law",
  "International Arbitration",
  "ISDS",
  "ADR",
  "Employment Law",
  "Maritime Arbitration",
  "Construction Arbitration",
  "Oil & Gas Arbitration",
  "Sports Arbitration",
  "Technology",
];

const Articles = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { data: articles, isLoading } = useArticles(
    selectedCategory === "All" ? undefined : selectedCategory
  );

  return (
    <Layout>
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeader
            badge="Legal Research"
            title="Articles & Publications"
            subtitle="In-depth legal commentary, arbitration research, and dispute resolution analysis from our editorial team."
          />

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground hover:bg-primary/10 hover:text-primary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {isLoading && (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles?.map((article) => {
              const excerptLimit = 160;
              const excerpt = article.excerpt ?? "";
              const longExcerpt = excerpt.length > excerptLimit;
              return (
                <article key={article.id} className="glass-card hover-lift group overflow-hidden flex flex-col">
                  {article.image && (
                    <Link to={`/articles/${article.slug}`} className="block bg-muted/30 flex justify-center overflow-hidden">
                      <StorageImage
                        src={article.image}
                        bucketHint="article-images"
                        alt={article.title}
                        loading="lazy"
                        className="max-h-[420px] w-auto max-w-full h-auto object-contain"
                      />
                    </Link>
                  )}
                  <div className="p-6 flex flex-col flex-1">
                    <span className="inline-block self-start px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3">
                      {article.category}
                    </span>
                    <h2 className="font-heading font-bold text-xl leading-snug mb-2 group-hover:text-primary transition-colors">
                      <Link to={`/articles/${article.slug}`} className="hover:underline">
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                      {longExcerpt ? excerpt.slice(0, excerptLimit).trimEnd() + "… " : excerpt + " "}
                      <Link to={`/articles/${article.slug}`} className="text-primary font-medium hover:underline">
                        Read more
                      </Link>
                    </p>
                    <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" /> {article.author}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {article.views_count}</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(article.created_at).toLocaleDateString("en-NG", {
                            month: "short", day: "numeric", year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {articles?.length === 0 && !isLoading && (
            <p className="text-center text-muted-foreground py-12">No articles found in this category.</p>
          )}
        </div>
      </section>
      <NewsletterSection />
    </Layout>
  );
};

export default Articles;
