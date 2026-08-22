import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateCase } from "@/hooks/useCases";
import { useToast } from "@/hooks/use-toast";
import { caseSchema, safeErrorMessage } from "@/lib/security";
import { Loader2, Briefcase } from "lucide-react";

const NewCase = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();
  const createCase = useCreateCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = caseSchema.safeParse({ title, description });
    if (!parsed.success) {
      toast({
        title: "Check the form",
        description: parsed.error.issues[0].message,
        variant: "destructive",
      });
      return;
    }
    try {
      const created = await createCase.mutateAsync(parsed.data);
      toast({ title: "Case filed", description: "An arbitrator will review it shortly." });
      navigate(`/cases/${created.id}`);
    } catch (e) {
      toast({ title: "Could not file case", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  return (
    <Layout>
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Briefcase className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-2xl">File a new case</h1>
              <p className="text-sm text-muted-foreground">
                Provide a clear title and a detailed description.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
            <div>
              <label className="text-sm font-medium block mb-2">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief summary of the dispute"
                maxLength={300}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-2">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the parties, the dispute, the relief sought, and any relevant background."
                rows={10}
                maxLength={20000}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                {description.length} / 20000 characters
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => navigate("/cases")}>
                Cancel
              </Button>
              <Button type="submit" disabled={createCase.isPending}>
                {createCase.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "File case"}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </Layout>
  );
};

export default NewCase;
