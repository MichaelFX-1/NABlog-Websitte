import { useMemo, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Trash2, Upload, FileText, Image as ImageIcon, ExternalLink } from "lucide-react";
import { useCategories } from "@/hooks/useCategories";
import {
  CategoryMaterial,
  materialPublicUrl,
  useCategoryMaterials,
  useDeleteMaterial,
  useUploadMaterial,
} from "@/hooks/useCategoryMaterials";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { safeErrorMessage } from "@/lib/security";

const formatBytes = (n: number) => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
};

const AdminMaterials = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: categories = [], isLoading: catsLoading } = useCategories();
  const [categoryId, setCategoryId] = useState<string>("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const activeCategoryId = categoryId || categories[0]?.id || "";

  const { data: materials = [], isLoading } = useCategoryMaterials(activeCategoryId);
  const uploadMut = useUploadMaterial();
  const deleteMut = useDeleteMaterial();

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === activeCategoryId),
    [categories, activeCategoryId],
  );

  const reset = () => {
    setName("");
    setDescription("");
    setFile(null);
    const input = document.getElementById("material-file") as HTMLInputElement | null;
    if (input) input.value = "";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeCategoryId || !file || !name.trim()) {
      toast({ title: "Missing fields", description: "Pick a category, name, and file.", variant: "destructive" });
      return;
    }
    try {
      await uploadMut.mutateAsync({
        categoryId: activeCategoryId,
        name: name.trim(),
        description: description.trim() || undefined,
        file,
        uploadedBy: user.id,
      });
      toast({ title: "Uploaded" });
      reset();
    } catch (err) {
      toast({ title: "Upload failed", description: safeErrorMessage(err), variant: "destructive" });
    }
  };

  const remove = async (m: CategoryMaterial) => {
    if (!confirm(`Delete "${m.name}"?`)) return;
    try {
      await deleteMut.mutateAsync(m);
      toast({ title: "Deleted" });
    } catch (err) {
      toast({ title: "Delete failed", description: safeErrorMessage(err), variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="glass-card p-5">
          <h2 className="font-heading font-semibold mb-4">Upload arbitrator material</h2>
          {catsLoading ? (
            <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
          ) : categories.length === 0 ? (
            <p className="text-sm text-muted-foreground">Create a category first.</p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="text-sm font-medium block mb-1">Category</label>
                <select
                  value={activeCategoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <Input
                placeholder="Title (e.g. Model Arbitration Clause 2024)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={150}
                required
              />
              <Textarea
                placeholder="Short description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
                rows={2}
              />
              <Input
                id="material-file"
                type="file"
                accept="application/pdf,image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
              <p className="text-xs text-muted-foreground">PDF or image. Max 25 MB.</p>
              <Button type="submit" disabled={uploadMut.isPending}>
                {uploadMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Upload className="h-4 w-4 mr-1" /> Upload</>}
              </Button>
            </form>
          )}
        </div>

        <div className="glass-card p-5">
          <h2 className="font-heading font-semibold mb-4">
            Materials in {activeCategory?.name ?? "—"}
          </h2>
          {isLoading ? (
            <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
          ) : materials.length === 0 ? (
            <p className="text-sm text-muted-foreground">No materials uploaded for this category yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {materials.map((m) => {
                const isImage = m.mime_type.startsWith("image/");
                const Icon = isImage ? ImageIcon : FileText;
                return (
                  <li key={m.id} className="py-3 flex items-start gap-3">
                    <div className="w-10 h-10 rounded-md bg-secondary flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{m.name}</p>
                      {m.description && <p className="text-xs text-muted-foreground line-clamp-2">{m.description}</p>}
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatBytes(m.file_size)} • {new Date(m.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <a
                        href={materialPublicUrl(m.file_path)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-secondary"
                        title="Open"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <Button size="icon" variant="ghost" onClick={() => remove(m)} disabled={deleteMut.isPending}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminMaterials;
