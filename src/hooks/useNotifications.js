import { useEffect } from "https://esm.sh/react@18.3.1?target=es2020";
import { useMutation, useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { useAuth } from "../contexts/AuthContext.js";
export function useNotifications(limit = 30) {
    const { user } = useAuth();
    const qc = useQueryClient();
    const query = useQuery({
        queryKey: ["notifications", user?.id ?? "anon"],
        queryFn: async () => {
            if (!user)
                return [];
            const { data, error } = await supabase
                .from("notifications")
                .select("*")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(limit);
            if (error)
                throw error;
            return data ?? [];
        },
        enabled: !!user,
    });
    // Realtime subscription
    useEffect(() => {
        if (!user)
            return;
        const channel = supabase
            .channel(`notif:${user.id}`)
            .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, () => qc.invalidateQueries({ queryKey: ["notifications", user.id] }))
            .subscribe();
        return () => {
            supabase.removeChannel(channel);
        };
    }, [user, qc]);
    return query;
}
export function useUnreadCount() {
    const { data } = useNotifications(50);
    return (data ?? []).filter((n) => !n.is_read).length;
}
export function useMarkNotificationRead() {
    const qc = useQueryClient();
    const { user } = useAuth();
    return useMutation({
        mutationFn: async (id) => {
            const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
            if (error)
                throw error;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications", user?.id ?? "anon"] }),
    });
}
export function useMarkAllRead() {
    const qc = useQueryClient();
    const { user } = useAuth();
    return useMutation({
        mutationFn: async () => {
            if (!user)
                return;
            const { error } = await supabase
                .from("notifications")
                .update({ is_read: true })
                .eq("user_id", user.id)
                .eq("is_read", false);
            if (error)
                throw error;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications", user?.id ?? "anon"] }),
    });
}
