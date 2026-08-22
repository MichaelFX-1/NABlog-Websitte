import { useQuery } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
export function useTrustScore(userId) {
    return useQuery({
        queryKey: ["trust-score", userId],
        queryFn: async () => {
            if (!userId)
                return null;
            const { data } = await supabase.from("trust_scores").select("*").eq("user_id", userId).maybeSingle();
            return data ?? { score: 50 };
        },
        enabled: !!userId,
    });
}
