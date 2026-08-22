import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type CategoryMaterial = {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  file_path: string;
  mime_type: string;
  file_size: number;
  uploaded_by: string;
  created_at: string;
  updated_at: string;
};

export const materialPublicUrl = (path: string) =>
  supabase.storage.from("category-materials").getPublicUrl(path).data.publicUrl;

export function useCategoryMaterials(categoryId?: string) {
  return useQuery({
    queryKey: ["category-materials", categoryId ?? "all"],
    queryFn: async (): Promise<CategoryMaterial[]> => {
      let q = supabase
        .from("category_materials" as never)
        .select("*")
        .order("created_at", { ascending: false });
      if (categoryId) q = q.eq("category_id", categoryId);
      const { data, error } = await q;
      if (error) throw error;
      return (data as unknown as CategoryMaterial[]) ?? [];
    },
  });
}

export function useUploadMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      categoryId: string;
      name: string;
      description?: string;
      file: File;
      uploadedBy: string;
    }) => {
      const { file, categoryId, uploadedBy, name, description } = input;

      // Client-side validation (defense in depth — RLS still enforces admin-only)
      const allowed = ["application/pdf", "image/png", "image/jpeg", "image/webp", "image/gif"];
      if (!allowed.includes(file.type)) throw new Error("Only PDF or image files are allowed.");
      if (file.size > 25 * 1024 * 1024) throw new Error("File must be 25 MB or smaller.");

      const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
      const path = `${categoryId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("category-materials")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) throw upErr;

      const { data, error } = await supabase
        .from("category_materials" as never)
        .insert({
          category_id: categoryId,
          name,
          description: description ?? null,
          file_path: path,
          mime_type: file.type,
          file_size: file.size,
          uploaded_by: uploadedBy,
        } as never)
        .select()
        .single();
      if (error) {
        // Roll back the storage upload if the DB insert is denied (RLS, etc.)
        await supabase.storage.from("category-materials").remove([path]);
        throw error;
      }
      return data as unknown as CategoryMaterial;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["category-materials"] }),
  });
}

export function useDeleteMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: CategoryMaterial) => {
      const { error } = await supabase
        .from("category_materials" as never)
        .delete()
        .eq("id", m.id);
      if (error) throw error;
      // Best-effort storage cleanup (RLS allows admins)
      await supabase.storage.from("category-materials").remove([m.file_path]);
      return m.id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["category-materials"] }),
  });
}
