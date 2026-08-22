import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useTrustScore(userId?: string) {
  return useQuery({
    queryKey: ["trust-score", userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data } = await supabase.from("trust_scores" as never).select("*").eq("user_id", userId).maybeSingle();
      return (data as { score: number } | null) ?? { score: 50 };
    },
    enabled: !!userId,
  });
}
