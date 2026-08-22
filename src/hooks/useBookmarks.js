import { useMutation, useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { useAuth } from "../contexts/AuthContext.js";
export function useIsBookmarked(contentType, contentId) {
    const { user } = useAuth();
    return useQuery({
        queryKey: ["bookmark", contentType, contentId, user?.id],
        queryFn: async () => {
            if (!user)
                return false;
            const { data } = await supabase
                .from("bookmarks")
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
        mutationFn: async ({ contentType, contentId, current }) => {
            if (!user)
                throw new Error("Sign in to bookmark");
            if (current) {
                await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("content_type", contentType).eq("content_id", contentId);
            }
            else {
                await supabase.from("bookmarks").insert({ user_id: user.id, content_type: contentType, content_id: contentId });
            }
        },
        onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ["bookmark", v.contentType, v.contentId] }),
    });
}
