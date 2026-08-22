import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { useSubscribeNewsletter } from "@/hooks/useNewsletter";
import { useToast } from "@/hooks/use-toast";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const subscribe = useSubscribeNewsletter();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    subscribe.mutate(email, {
      onSuccess: () => {
        toast({ title: "Subscribed!", description: "You'll receive our latest arbitration updates." });
        setEmail("");
      },
      onError: (err: Error) => {
        toast({ title: "Oops!", description: err.message, variant: "destructive" });
      },
    });
  };

  return (
    <section className="py-16 bg-secondary/50">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-heading font-bold mb-2">Stay Updated</h2>
        <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
          Subscribe to our newsletter for the latest arbitration articles, case analyses, and legal intelligence.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="flex-1 px-4 py-3 rounded-lg border border-input bg-background text-foreground text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
          />
          <button
            type="submit"
            disabled={subscribe.isPending}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {subscribe.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
};

export default NewsletterSection;
