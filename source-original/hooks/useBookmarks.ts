import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useIsBookmarked(contentType: "post" | "article", contentId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["bookmark", contentType, contentId, user?.id],
    queryFn: async () => {
      if (!user) return false;
      const { data } = await supabase
        .from("bookmarks" as never)
        .select("id")
        .eq("user_id", user.id)
        .eq("content_type", contentType)
        .eq("content_id", contentId)
        .maybeSingle();
      return !!data;
    },
    enabled: !!user && !!contentId,
  });
}

export function useToggleBookmark() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ contentType, contentId, current }: { contentType: "post" | "article"; contentId: string; current: boolean }) => {
      if (!user) throw new Error("Sign in to bookmark");
      if (current) {
        await supabase.from("bookmarks" as never).delete().eq("user_id", user.id).eq("content_type", contentType).eq("content_id", contentId);
      } else {
        await supabase.from("bookmarks" as never).insert({ user_id: user.id, content_type: contentType, content_id: contentId } as never);
      }
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ["bookmark", v.contentType, v.contentId] }),
  });
}
