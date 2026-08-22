import { useMutation } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { emailSchema } from "../lib/security.js";
export function useSubscribeNewsletter() {
    return useMutation({
        mutationFn: async (email) => {
            const parsed = emailSchema.safeParse(email);
            if (!parsed.success) {
                throw new Error(parsed.error.issues[0]?.message ?? "Invalid email");
            }
            const { error } = await supabase
                .from("newsletter_subscribers")
                .insert({ email: parsed.data });
            if (error) {
                if (error.code === "23505")
                    throw new Error("You're already subscribed!");
                throw new Error("Could not subscribe. Please try again.");
            }
        },
    });
}
