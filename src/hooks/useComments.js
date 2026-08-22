import { useQuery, useMutation, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { commentSchema, checkRateLimit } from "../lib/security.js";
export function useComments(articleId) {
    return useQuery({
        queryKey: ["comments", articleId],
        queryFn: async () => {
            // Pagination cap: max 200 comments per fetch (anti-scraping)
            const { data, error } = await supabase
                .from("comments")
                .select("*")
                .eq("article_id", articleId)
                .order("created_at", { ascending: true })
                .limit(200);
            if (error)
                throw error;
            return data;
        },
        enabled: !!articleId,
    });
}
export function useAddComment() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (comment) => {
            const parsed = commentSchema.safeParse({ content: comment.content });
            if (!parsed.success) {
                throw new Error(parsed.error.issues[0]?.message ?? "Invalid comment");
            }
            const gate = await checkRateLimit("comment", {
                resource_type: "article",
                resource_id: comment.article_id,
            });
            if (!gate.allowed) {
                throw new Error("You're commenting too fast. Please wait a moment.");
            }
            const { error } = await supabase.from("comments").insert({
                ...comment,
                content: parsed.data.content,
            });
            if (error)
                throw new Error(error.message || "Could not post comment.");
        },
        onSuccess: (_d, vars) => {
            qc.invalidateQueries({ queryKey: ["comments", vars.article_id] });
        },
    });
}
