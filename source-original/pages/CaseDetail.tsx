import { useParams, useNavigate, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { useCase, useUpdateCase, type CaseStatus } from "@/hooks/useCases";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { safeErrorMessage } from "@/lib/security";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import CaseFileSection from "@/components/CaseFileSection";

const STATUS_OPTIONS: { value: CaseStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "in_review", label: "In Review" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const CaseDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isArbitrator, isAdmin } = useAuth();
  const { data: c, isLoading } = useCase(id);
  const updateCase = useUpdateCase();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!c) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <p className="text-muted-foreground mb-4">Case not found or you don't have access.</p>
          <Button asChild variant="outline">
            <Link to="/cases">Back to cases</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const canManage =
    !!user && ((isArbitrator && c.assigned_to === user.id) || isAdmin);
  const canSelfAssign = !!user && isArbitrator && !c.assigned_to;

  const setStatus = async (status: CaseStatus) => {
    try {
      await updateCase.mutateAsync({ id: c.id, status });
      toast({ title: "Case updated" });
    } catch (e) {
      toast({ title: "Update failed", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  const claimCase = async () => {
    if (!user) return;
    try {
      await updateCase.mutateAsync({ id: c.id, assigned_to: user.id, status: "in_review" });
      toast({ title: "Case assigned to you" });
    } catch (e) {
      toast({ title: "Could not claim", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  return (
    <Layout>
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <button
            onClick={() => navigate("/cases")}
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back to cases
          </button>

          <div className="glass-card p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <h1 className="font-heading font-bold text-2xl mb-2">{c.title}</h1>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                    {STATUS_OPTIONS.find((s) => s.value === c.status)?.label ?? c.status}
                  </span>
                  <span>Filed {new Date(c.created_at).toLocaleString()}</span>
                  <span>{c.assigned_to ? "Assigned" : "Awaiting assignment"}</span>
                </div>
              </div>
            </div>

            <div className="prose prose-sm max-w-none mb-6">
              <p className="whitespace-pre-wrap leading-relaxed">{c.description}</p>
            </div>

            {(canManage || canSelfAssign) && (
              <div className="border-t border-border pt-4 flex flex-wrap gap-3 items-center">
                {canSelfAssign && (
                  <Button onClick={claimCase} disabled={updateCase.isPending}>
                    Claim this case
                  </Button>
                )}
                {canManage && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Status:</span>
                    <Select value={c.status} onValueChange={(v) => setStatus(v as CaseStatus)}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}

            <CaseFileSection caseId={c.id} />
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CaseDetail;
