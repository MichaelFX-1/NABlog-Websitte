import { useMutation, useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { caseSchema } from "../lib/security.js";
/** Lists cases the current user can see (RLS enforces creator/assignee/admin). */
export function useCases() {
    return useQuery({
        queryKey: ["cases"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("cases")
                .select("*")
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            return (data ?? []);
        },
    });
}
export function useCase(id) {
    return useQuery({
        queryKey: ["case", id],
        queryFn: async () => {
            if (!id)
                return null;
            const { data, error } = await supabase
                .from("cases")
                .select("*")
                .eq("id", id)
                .maybeSingle();
            if (error)
                throw error;
            return data;
        },
        enabled: !!id,
    });
}
export function useCreateCase() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            const parsed = caseSchema.parse(input);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user)
                throw new Error("Not authenticated");
            const { data, error } = await supabase
                .from("cases")
                .insert({
                title: parsed.title,
                description: parsed.description,
                created_by: user.id,
            })
                .select()
                .single();
            if (error)
                throw error;
            return data;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["cases"] }),
    });
}
export function useUpdateCase() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...patch }) => {
            const { data, error } = await supabase
                .from("cases")
                .update(patch)
                .eq("id", id)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        },
        onSuccess: (_d, vars) => {
            qc.invalidateQueries({ queryKey: ["cases"] });
            qc.invalidateQueries({ queryKey: ["case", vars.id] });
        },
    });
}
