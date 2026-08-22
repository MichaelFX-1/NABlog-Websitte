import { useMutation, useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
export function useCategories() {
    return useQuery({
        queryKey: ["categories"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("categories")
                .select("*")
                .order("name", { ascending: true });
            if (error)
                throw error;
            return data ?? [];
        },
    });
}
export function useCreateCategory() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
            const { data, error } = await supabase
                .from("categories")
                .insert({ name: input.name, slug, description: input.description ?? null })
                .select()
                .single();
            if (error)
                throw error;
            return data;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
    });
}
export function useUpdateCategory() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            const patch = {};
            if (input.name !== undefined)
                patch.name = input.name;
            if (input.description !== undefined)
                patch.description = input.description;
            const { data, error } = await supabase
                .from("categories")
                .update(patch)
                .eq("id", input.id)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
    });
}
export function useDeleteCategory() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const { error } = await supabase.from("categories").delete().eq("id", id);
            if (error)
                throw error;
            return id;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
    });
}
