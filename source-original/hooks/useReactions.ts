import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/lib/sessionId";

export function useReactions(articleId: string) {
  const sessionId = getSessionId();
  return useQuery({
    queryKey: ["reactions", articleId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reactions")
        .select("*")
        .eq("article_id", articleId);
      if (error) throw error;
      const total = data.length;
      const userReacted = data.some((r) => r.session_id === sessionId);
      return { total, userReacted, reactions: data };
    },
    enabled: !!articleId,
  });
}

export function useToggleReaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (articleId: string) => {
      const sessionId = getSessionId();
      // Check existing
      const { data: existing } = await supabase
        .from("reactions")
        .select("id")
        .eq("article_id", articleId)
        .eq("session_id", sessionId)
        .eq("reaction_type", "like");
      
      if (existing && existing.length > 0) {
        await supabase.from("reactions").delete().eq("id", existing[0].id);
      } else {
        await supabase.from("reactions").insert({
          article_id: articleId,
          session_id: sessionId,
          reaction_type: "like",
        });
      }
    },
    onSuccess: (_d, articleId) => {
      qc.invalidateQueries({ queryKey: ["reactions", articleId] });
    },
  });
}
