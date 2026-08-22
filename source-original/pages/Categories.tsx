import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import { Loader2, Scale } from "lucide-react";
import { Link } from "react-router-dom";
import { useCategories } from "@/hooks/useCategories";

const Categories = () => {
  const { data: categories = [], isLoading } = useCategories();

  return (
    <Layout>
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeader
            badge="Legal Taxonomy"
            title="Arbitration Categories"
            subtitle="Navigate structured legal intelligence across all major arbitration domains and practice areas."
          />
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : categories.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">
              No categories yet. An administrator can create them.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((c) => (
                <Link
                  to={`/categories/${c.slug}`}
                  key={c.id}
                  className="glass-card hover-lift p-6 group block"
                >
                  <Scale className="h-10 w-10 text-primary mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="font-heading font-semibold mb-1">{c.name}</h3>
                  {c.description && (
                    <p className="text-muted-foreground text-sm line-clamp-3">{c.description}</p>
                  )}
                  <span className="text-xs text-primary font-medium mt-3 inline-block">
                    Browse materials &amp; articles →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Categories;
