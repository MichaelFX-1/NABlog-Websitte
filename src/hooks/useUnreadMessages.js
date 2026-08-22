import { useEffect } from "https://esm.sh/react@18.3.1?target=es2020";
import { useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { useAuth } from "../contexts/AuthContext.js";
/** Returns count of unread DMs for the current user; updates in realtime. */
export function useUnreadMessageCount() {
    const { user } = useAuth();
    const qc = useQueryClient();
    const { data: count = 0 } = useQuery({
        queryKey: ["unread-dm-count", user?.id],
        queryFn: async () => {
            if (!user)
                return 0;
            const { count: c } = await supabase
                .from("direct_messages")
                .select("*", { count: "exact", head: true })
                .eq("receiver_id", user.id)
                .is("read_at", null);
            return c ?? 0;
        },
        enabled: !!user,
        refetchInterval: 15000,
    });
    useEffect(() => {
        if (!user)
            return;
        const ch = supabase
            .channel(`dm-unread-${user.id}`)
            .on("postgres_changes", { event: "*", schema: "public", table: "direct_messages", filter: `receiver_id=eq.${user.id}` }, () => qc.invalidateQueries({ queryKey: ["unread-dm-count", user.id] }))
            .subscribe();
        return () => { supabase.removeChannel(ch); };
    }, [user?.id, qc]);
    return count;
}
