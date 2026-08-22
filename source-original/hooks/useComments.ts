import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { commentSchema, checkRateLimit } from "@/lib/security";

export function useComments(articleId: string) {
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
      if (error) throw error;
      return data;
    },
    enabled: !!articleId,
  });
}

export function useAddComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (comment: {
      article_id: string;
      author_name: string;
      content: string;
      user_id?: string;
      parent_id?: string;
      image_url?: string;
    }) => {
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
      if (error) throw new Error(error.message || "Could not post comment.");
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["comments", vars.article_id] });
    },
  });
}
