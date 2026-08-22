import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useCategories, useCreateCategory, useDeleteCategory, useUpdateCategory } from "@/hooks/useCategories";
import { safeErrorMessage } from "@/lib/security";
import { Loader2, Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { z } from "zod";

const nameSchema = z.string().trim().min(2, "Name too short").max(80, "Name too long");
const descSchema = z.string().trim().max(400, "Description too long").optional();

const AdminCategories = () => {
  const { data: cats, isLoading } = useCategories();
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const del = useDeleteCategory();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = nameSchema.safeParse(name);
    const d = descSchema.safeParse(description || undefined);
    if (!n.success) return toast({ title: "Invalid name", description: n.error.issues[0].message, variant: "destructive" });
    if (!d.success) return toast({ title: "Invalid description", description: d.error.issues[0].message, variant: "destructive" });
    try {
      await create.mutateAsync({ name: n.data, description: d.data });
      setName(""); setDescription("");
      toast({ title: "Category added" });
    } catch (e) {
      toast({ title: "Could not add", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  const startEdit = (c: { id: string; name: string; description: string | null }) => {
    setEditingId(c.id); setEditName(c.name); setEditDesc(c.description ?? "");
  };

  const saveEdit = async (id: string) => {
    const n = nameSchema.safeParse(editName);
    if (!n.success) return toast({ title: "Invalid name", description: n.error.issues[0].message, variant: "destructive" });
    try {
      await update.mutateAsync({ id, name: n.data, description: editDesc });
      setEditingId(null);
      toast({ title: "Saved" });
    } catch (e) {
      toast({ title: "Could not save", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try { await del.mutateAsync(id); toast({ title: "Deleted" }); }
    catch (e) { toast({ title: "Could not delete", description: safeErrorMessage(e), variant: "destructive" }); }
  };

  return (
    <AdminLayout>
      <form onSubmit={submit} className="glass-card p-5 space-y-3 mb-6">
        <h2 className="font-heading font-semibold">Add category</h2>
        <Input placeholder="Name (e.g. Sports Arbitration)" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
        <Textarea placeholder="Optional description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={400} />
        <div className="flex justify-end">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4 mr-1" /> Add</>}
          </Button>
        </div>
      </form>

      <div className="glass-card p-5">
        <h2 className="font-heading font-semibold mb-4">All categories</h2>
        {isLoading ? (
          <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : (cats?.length ?? 0) === 0 ? (
          <p className="text-sm text-muted-foreground">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {cats!.map((c) => (
              <li key={c.id} className="py-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  {editingId === c.id ? (
                    <div className="space-y-2">
                      <Input value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={80} />
                      <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={2} maxLength={400} />
                    </div>
                  ) : (
                    <>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-muted-foreground">/{c.slug}</div>
                      {c.description && <div className="text-sm mt-1">{c.description}</div>}
                    </>
                  )}
                </div>
                <div className="flex gap-1">
                  {editingId === c.id ? (
                    <>
                      <Button size="icon" variant="ghost" onClick={() => saveEdit(c.id)} disabled={update.isPending}>
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => setEditingId(null)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="icon" variant="ghost" onClick={() => startEdit(c)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(c.id)} disabled={del.isPending}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCategories;
