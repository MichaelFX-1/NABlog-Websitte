import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { contactSchema } from "@/lib/security";

/**
 * Submits the contact form via the contact-send edge function.
 * The edge function persists the row, sends a real Resend email to
 * nigerianarbitrationblog@gmail.com, and returns honest success/failure.
 */
export function useSubmitContact() {
  return useMutation({
    mutationFn: async (data: { name: string; email: string; subject: string; message: string }) => {
      const parsed = contactSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
      }
      const { data: resp, error } = await supabase.functions.invoke("contact-send", {
        body: parsed.data,
      });
      if (error) throw new Error(error.message ?? "Could not send your message");
      if (resp?.error) throw new Error(resp.error);
      return resp;
    },
  });
}
