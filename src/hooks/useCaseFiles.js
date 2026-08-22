import { useMutation, useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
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
export function useCaseFiles(caseId) {
    return useQuery({
        queryKey: ["case-files", caseId],
        queryFn: async () => {
            if (!caseId)
                return [];
            const { data, error } = await supabase
                .from("case_files")
                .select("*")
                .eq("case_id", caseId)
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            return (data ?? []);
        },
        enabled: !!caseId,
    });
}
export function getCaseFileUrl(filePath) {
    return supabase.storage
        .from("case-files")
        .createSignedUrl(filePath, 60 * 10) // 10 min
        .then(({ data }) => data?.signedUrl ?? null);
}
export function useUploadCaseFile() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ caseId, file }) => {
            if (!ALLOWED.includes(file.type)) {
                throw new Error(`File type not allowed: ${file.type || "unknown"}`);
            }
            if (file.size > MAX_BYTES) {
                throw new Error(`File too large. Max ${MAX_BYTES / 1024 / 1024}MB.`);
            }
            const { data: { user } } = await supabase.auth.getUser();
            if (!user)
                throw new Error("Not authenticated");
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
            const path = `${caseId}/${Date.now()}_${safeName}`;
            const { error: upErr } = await supabase.storage
                .from("case-files")
                .upload(path, file, { contentType: file.type, upsert: false });
            if (upErr)
                throw upErr;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const insertClient = supabase.from("case_files");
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
            return data;
        },
        onSuccess: (_d, vars) => {
            qc.invalidateQueries({ queryKey: ["case-files", vars.caseId] });
        },
    });
}
export function useDeleteCaseFile() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (file) => {
            await supabase.storage.from("case-files").remove([file.file_path]);
            const { error } = await supabase.from("case_files").delete().eq("id", file.id);
            if (error)
                throw error;
        },
        onSuccess: (_d, file) => {
            qc.invalidateQueries({ queryKey: ["case-files", file.case_id] });
        },
    });
}
