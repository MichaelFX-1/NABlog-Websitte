import { useParams, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, FileText, Image as ImageIcon, Download, ArrowLeft } from "lucide-react";
import { Category } from "@/hooks/useCategories";
import { useCategoryMaterials, materialPublicUrl } from "@/hooks/useCategoryMaterials";

const formatBytes = (n: number) => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
};

const CategoryDetail = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: category, isLoading: catLoading } = useQuery({
    queryKey: ["category", slug],
    queryFn: async (): Promise<Category | null> => {
      const { data, error } = await supabase
        .from("categories" as never)
        .select("*")
        .eq("slug", slug as string)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as Category) ?? null;
    },
    enabled: !!slug,
  });

  const { data: articles = [], isLoading: artsLoading } = useQuery({
    queryKey: ["articles-by-category", category?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .eq("category_id", category!.id)
        .eq("published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!category?.id,
  });

  const { data: materials = [], isLoading: matsLoading } = useCategoryMaterials(category?.id);

  if (catLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-32">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!category) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-heading font-bold">Category not found</h1>
          <Link to="/categories" className="text-primary hover:underline mt-4 inline-block">
            ← Back to categories
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <Link to="/categories" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4">
            <ArrowLeft className="h-4 w-4 mr-1" /> All categories
          </Link>
          <SectionHeader
            badge="Legal Taxonomy"
            title={category.name}
            subtitle={category.description ?? "Curated articles and arbitrator materials in this practice area."}
          />

          {/* Materials */}
          <div className="mb-12">
            <h2 className="font-heading font-semibold text-xl mb-4">Arbitrator materials</h2>
            {matsLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : materials.length === 0 ? (
              <p className="text-sm text-muted-foreground">No materials have been uploaded for this category yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {materials.map((m) => {
                  const isImage = m.mime_type.startsWith("image/");
                  const Icon = isImage ? ImageIcon : FileText;
                  const url = materialPublicUrl(m.file_path);
                  return (
                    <a
                      key={m.id}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-card hover-lift p-5 flex flex-col group"
                    >
                      {isImage ? (
                        <div className="aspect-video rounded-md overflow-hidden mb-3 bg-secondary">
                          <img src={url} alt={m.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        </div>
                      ) : (
                        <div className="aspect-video rounded-md mb-3 bg-primary/5 flex items-center justify-center">
                          <Icon className="h-10 w-10 text-primary" />
                        </div>
                      )}
                      <h3 className="font-semibold text-sm line-clamp-2">{m.name}</h3>
                      {m.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{m.description}</p>}
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{formatBytes(m.file_size)}</span>
                        <span className="inline-flex items-center text-primary font-medium">
                          <Download className="h-3 w-3 mr-1" /> Open
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Articles */}
          <div>
            <h2 className="font-heading font-semibold text-xl mb-4">Articles</h2>
            {artsLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : articles.length === 0 ? (
              <p className="text-sm text-muted-foreground">No published articles in this category yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {articles.map((a) => (
                  <li key={a.id} className="py-4">
                    <Link to={`/articles/${a.slug}`} className="block group">
                      <h3 className="font-semibold group-hover:text-primary">{a.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{a.excerpt}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {a.author} • {new Date(a.created_at).toLocaleDateString()}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CategoryDetail;
