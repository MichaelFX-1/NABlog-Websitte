import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ArbitratorPreview = {
  user_id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
};

/**
 * Public list of arbitrators, derived from user_roles + profiles.
 * Both tables are publicly readable, so this works for the homepage.
 */
export function useArbitrators(limit = 8) {
  return useQuery({
    queryKey: ["arbitrators", limit],
    queryFn: async (): Promise<ArbitratorPreview[]> => {
      const { data: roleRows, error: roleErr } = await supabase
        .from("user_roles" as never)
        .select("user_id, role")
        .in("role", ["arbitrator", "admin"]);
      if (roleErr) throw roleErr;
      const ids = Array.from(
        new Set(((roleRows as { user_id: string }[] | null) ?? []).map((r) => r.user_id))
      );
      if (ids.length === 0) return [];
      const { data: profiles, error: pErr } = await supabase
        .from("profiles")
        .select("user_id, username, display_name, bio, avatar_url")
        .in("user_id", ids)
        .limit(limit);
      if (pErr) throw pErr;
      return (profiles as ArbitratorPreview[]) ?? [];
    },
  });
}
