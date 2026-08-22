import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import SectionHeader from "@/components/SectionHeader";
import { useCases } from "@/hooks/useCases";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Briefcase } from "lucide-react";

const STATUS_LABEL: Record<string, string> = {
  open: "Open",
  in_review: "In Review",
  resolved: "Resolved",
  closed: "Closed",
};

const Cases = () => {
  const { user } = useAuth();
  const { data: cases, isLoading } = useCases();

  return (
    <Layout>
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
            <SectionHeader
              badge="Arbitration"
              title="My Cases"
              subtitle="Cases you have filed or been assigned to."
            />
            {user && (
              <Button asChild>
                <Link to="/cases/new">
                  <Plus className="h-4 w-4 mr-1" /> New case
                </Link>
              </Button>
            )}
          </div>

          {!user ? (
            <p className="text-muted-foreground">
              Please <Link to="/auth" className="text-primary underline">sign in</Link> to view cases.
            </p>
          ) : isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : cases && cases.length > 0 ? (
            <div className="space-y-3">
              {cases.map((c) => (
                <Link
                  key={c.id}
                  to={`/cases/${c.id}`}
                  className="block glass-card p-5 hover-lift"
                >
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <h3 className="font-heading font-semibold text-lg line-clamp-1">{c.title}</h3>
                    <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium whitespace-nowrap">
                      {STATUS_LABEL[c.status] ?? c.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{c.description}</p>
                  <div className="mt-3 text-xs text-muted-foreground">
                    Filed {new Date(c.created_at).toLocaleDateString()}
                    {c.assigned_to ? " • Assigned" : " • Awaiting assignment"}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 glass-card">
              <Briefcase className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">No cases yet.</p>
              <Button asChild>
                <Link to="/cases/new">File your first case</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Cases;
