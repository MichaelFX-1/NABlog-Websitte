import { useQuery } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
/**
 * Public list of arbitrators, derived from user_roles + profiles.
 * Both tables are publicly readable, so this works for the homepage.
 */
export function useArbitrators(limit = 8) {
    return useQuery({
        queryKey: ["arbitrators", limit],
        queryFn: async () => {
            const { data: roleRows, error: roleErr } = await supabase
                .from("user_roles")
                .select("user_id, role")
                .in("role", ["arbitrator", "admin"]);
            if (roleErr)
                throw roleErr;
            const ids = Array.from(new Set((roleRows ?? []).map((r) => r.user_id)));
            if (ids.length === 0)
                return [];
            const { data: profiles, error: pErr } = await supabase
                .from("profiles")
                .select("user_id, username, display_name, bio, avatar_url")
                .in("user_id", ids)
                .limit(limit);
            if (pErr)
                throw pErr;
            return profiles ?? [];
        },
    });
}
