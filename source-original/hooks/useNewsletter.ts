import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { emailSchema } from "@/lib/security";

export function useSubscribeNewsletter() {
  return useMutation({
    mutationFn: async (email: string) => {
      const parsed = emailSchema.safeParse(email);
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Invalid email");
      }
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email: parsed.data });
      if (error) {
        if (error.code === "23505") throw new Error("You're already subscribed!");
        throw new Error("Could not subscribe. Please try again.");
      }
    },
  });
}
