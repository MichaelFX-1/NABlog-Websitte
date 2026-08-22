import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { Send, Loader2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useSubscribeNewsletter } from "../hooks/useNewsletter.js";
import { useToast } from "../hooks/use-toast.js";
const NewsletterSection = () => {
    const [email, setEmail] = useState("");
    const subscribe = useSubscribeNewsletter();
    const { toast } = useToast();
    const handleSubmit = (e) => {
        e.preventDefault();
        subscribe.mutate(email, {
            onSuccess: () => {
                toast({ title: "Subscribed!", description: "You'll receive our latest arbitration updates." });
                setEmail("");
            },
            onError: (err) => {
                toast({ title: "Oops!", description: err.message, variant: "destructive" });
            },
        });
    };
    return (_jsx("section", { className: "py-16 bg-secondary/50", children: _jsxs("div", { className: "container mx-auto px-4 text-center", children: [_jsx("h2", { className: "text-2xl md:text-3xl font-heading font-bold mb-2", children: "Stay Updated" }), _jsx("p", { className: "text-muted-foreground mb-6 max-w-lg mx-auto", children: "Subscribe to our newsletter for the latest arbitration articles, case analyses, and legal intelligence." }), _jsxs("form", { onSubmit: handleSubmit, className: "flex flex-col sm:flex-row gap-3 max-w-md mx-auto", children: [_jsx("input", { type: "email", required: true, value: email, onChange: (e) => setEmail(e.target.value), placeholder: "your@email.com", className: "flex-1 px-4 py-3 rounded-lg border border-input bg-background text-foreground text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" }), _jsxs("button", { type: "submit", disabled: subscribe.isPending, className: "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50", children: [subscribe.isPending ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : _jsx(Send, { className: "h-4 w-4" }), "Subscribe"] })] })] }) }));
};
export default NewsletterSection;
