import { useMutation, useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
export const materialPublicUrl = (path) => supabase.storage.from("category-materials").getPublicUrl(path).data.publicUrl;
export function useCategoryMaterials(categoryId) {
    return useQuery({
        queryKey: ["category-materials", categoryId ?? "all"],
        queryFn: async () => {
            let q = supabase
                .from("category_materials")
                .select("*")
                .order("created_at", { ascending: false });
            if (categoryId)
                q = q.eq("category_id", categoryId);
            const { data, error } = await q;
            if (error)
                throw error;
            return data ?? [];
        },
    });
}
export function useUploadMaterial() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            const { file, categoryId, uploadedBy, name, description } = input;
            // Client-side validation (defense in depth — RLS still enforces admin-only)
            const allowed = ["application/pdf", "image/png", "image/jpeg", "image/webp", "image/gif"];
            if (!allowed.includes(file.type))
                throw new Error("Only PDF or image files are allowed.");
            if (file.size > 25 * 1024 * 1024)
                throw new Error("File must be 25 MB or smaller.");
            const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
            const path = `${categoryId}/${crypto.randomUUID()}.${ext}`;
            const { error: upErr } = await supabase.storage
                .from("category-materials")
                .upload(path, file, { contentType: file.type, upsert: false });
            if (upErr)
                throw upErr;
            const { data, error } = await supabase
                .from("category_materials")
                .insert({
                category_id: categoryId,
                name,
                description: description ?? null,
                file_path: path,
                mime_type: file.type,
                file_size: file.size,
                uploaded_by: uploadedBy,
            })
                .select()
                .single();
            if (error) {
                // Roll back the storage upload if the DB insert is denied (RLS, etc.)
                await supabase.storage.from("category-materials").remove([path]);
                throw error;
            }
            return data;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["category-materials"] }),
    });
}
export function useDeleteMaterial() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (m) => {
            const { error } = await supabase
                .from("category_materials")
                .delete()
                .eq("id", m.id);
            if (error)
                throw error;
            // Best-effort storage cleanup (RLS allows admins)
            await supabase.storage.from("category-materials").remove([m.file_path]);
            return m.id;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["category-materials"] }),
    });
}
