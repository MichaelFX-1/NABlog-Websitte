import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { caseSchema } from "@/lib/security";
import { z } from "zod";

export type CaseStatus = "open" | "in_review" | "resolved" | "closed";

export interface ArbitrationCase {
  id: string;
  title: string;
  description: string;
  status: CaseStatus;
  created_by: string;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

/** Lists cases the current user can see (RLS enforces creator/assignee/admin). */
export function useCases() {
  return useQuery({
    queryKey: ["cases"],
    queryFn: async (): Promise<ArbitrationCase[]> => {
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ArbitrationCase[];
    },
  });
}

export function useCase(id: string | undefined) {
  return useQuery({
    queryKey: ["case", id],
    queryFn: async (): Promise<ArbitrationCase | null> => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as ArbitrationCase | null;
    },
    enabled: !!id,
  });
}

export function useCreateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: z.infer<typeof caseSchema>) => {
      const parsed = caseSchema.parse(input);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("cases")
        .insert({
          title: parsed.title,
          description: parsed.description,
          created_by: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data as ArbitrationCase;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cases"] }),
  });
}

export function useUpdateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string; status?: CaseStatus; assigned_to?: string | null }) => {
      const { data, error } = await supabase
        .from("cases")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as ArbitrationCase;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["cases"] });
      qc.invalidateQueries({ queryKey: ["case", vars.id] });
    },
  });
}
