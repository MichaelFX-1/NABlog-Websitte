import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CaseFile {
  id: string;
  case_id: string;
  uploaded_by: string;
  file_path: string;
  name: string;
  mime_type: string;
  file_size: number;
  created_at: string;
}

const MAX_BYTES = 25 * 1024 * 1024; // 25MB
const ALLOWED = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
];

export function useCaseFiles(caseId: string | undefined) {
  return useQuery({
    queryKey: ["case-files", caseId],
    queryFn: async (): Promise<CaseFile[]> => {
      if (!caseId) return [];
      const { data, error } = await supabase
        .from("case_files" as never)
        .select("*")
        .eq("case_id", caseId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as CaseFile[];
    },
    enabled: !!caseId,
  });
}

export function getCaseFileUrl(filePath: string): Promise<string | null> {
  return supabase.storage
    .from("case-files")
    .createSignedUrl(filePath, 60 * 10) // 10 min
    .then(({ data }) => data?.signedUrl ?? null);
}

export function useUploadCaseFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ caseId, file }: { caseId: string; file: File }) => {
      if (!ALLOWED.includes(file.type)) {
        throw new Error(`File type not allowed: ${file.type || "unknown"}`);
      }
      if (file.size > MAX_BYTES) {
        throw new Error(`File too large. Max ${MAX_BYTES / 1024 / 1024}MB.`);
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
      const path = `${caseId}/${Date.now()}_${safeName}`;
      const { error: upErr } = await supabase.storage
        .from("case-files")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) throw upErr;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const insertClient = supabase.from("case_files" as never) as any;
      const { data, error } = await insertClient
        .insert({
          case_id: caseId,
          uploaded_by: user.id,
          file_path: path,
          name: safeName,
          mime_type: file.type,
          file_size: file.size,
        })
        .select()
        .single();

      if (error) {
        // Roll back the storage object so we don't orphan files
        await supabase.storage.from("case-files").remove([path]);
        throw error;
      }
      return data as unknown as CaseFile;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["case-files", vars.caseId] });
    },
  });
}

export function useDeleteCaseFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: CaseFile) => {
      await supabase.storage.from("case-files").remove([file.file_path]);
      const { error } = await supabase.from("case_files" as never).delete().eq("id", file.id);
      if (error) throw error;
    },
    onSuccess: (_d, file) => {
      qc.invalidateQueries({ queryKey: ["case-files", file.case_id] });
    },
  });
}
