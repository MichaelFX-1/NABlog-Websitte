import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { useNavigate } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { useToast } from "../hooks/use-toast.js";
import { Scale, Mail, Loader2, ArrowLeft, Star, ShieldCheck } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { emailSchema, usernameSchema, displayNameSchema, otpCodeSchema, checkRateLimit, safeErrorMessage, } from "../lib/security.js";
/**
 * Passwordless email OTP auth (powered by Supabase / Lovable Cloud managed email).
 * Phone OTP was removed — Twilio integration was unreliable for the configured
 * region. Email + Google + Apple are the only sign-in surfaces now.
 *
 * Reader vs Arbitrator selector is kept at signup as a profile preference, but
 * BOTH roles can create posts AND articles — no role gates anywhere.
 */
const Auth = () => {
    const [stage, setStage] = useState("form");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [username, setUsername] = useState("");
    const [accountRole, setAccountRole] = useState("user");
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const navigate = useNavigate();
    // ---------- Send OTP ----------
    const sendCode = async (e) => {
        e.preventDefault();
        if (displayName.trim()) {
            const dn = displayNameSchema.safeParse(displayName);
            if (!dn.success) {
                toast({ title: "Invalid display name", description: dn.error.issues[0]?.message, variant: "destructive" });
                return;
            }
        }
        if (username.trim()) {
            const un = usernameSchema.safeParse(username);
            if (!un.success) {
                toast({ title: "Invalid username", description: un.error.issues[0]?.message, variant: "destructive" });
                return;
            }
        }
        setLoading(true);
        try {
            const gate = await checkRateLimit("login_attempt", { metadata: { method: "email" } });
            if (!gate.allowed) {
                toast({ title: "Too many attempts", description: "Please wait a moment and try again.", variant: "destructive" });
                return;
            }
            const meta = { role: accountRole };
            if (displayName.trim())
                meta.display_name = displayName.trim();
            if (username.trim())
                meta.username = username.trim().toLowerCase();
            const parsed = emailSchema.safeParse(email);
            if (!parsed.success) {
                toast({ title: "Invalid email", description: parsed.error.issues[0]?.message, variant: "destructive" });
                return;
            }
            const { error } = await supabase.auth.signInWithOtp({
                email: parsed.data,
                options: { data: meta, shouldCreateUser: true },
            });
            if (error)
                throw error;
            toast({ title: "Code sent", description: `Check ${parsed.data} for the 6-digit code.` });
            setStage("code");
        }
        catch (err) {
            toast({
                title: "Could not send code",
                description: safeErrorMessage(err, "Check the email format and try again."),
                variant: "destructive",
            });
        }
        finally {
            setLoading(false);
        }
    };
    // ---------- Verify OTP ----------
    const verifyCode = async (e) => {
        e.preventDefault();
        const parsed = otpCodeSchema.safeParse(otp);
        if (!parsed.success) {
            toast({ title: "Invalid code", description: parsed.error.issues[0]?.message, variant: "destructive" });
            return;
        }
        setLoading(true);
        try {
            const parsedEmail = emailSchema.safeParse(email);
            if (!parsedEmail.success)
                throw new Error("Email is no longer valid.");
            const { error } = await supabase.auth.verifyOtp({
                email: parsedEmail.data,
                token: parsed.data,
                type: "email",
            });
            if (error)
                throw error;
            toast({ title: "Welcome to NABlog", description: "You're signed in." });
            navigate("/");
        }
        catch (err) {
            toast({
                title: "Verification failed",
                description: safeErrorMessage(err, "Code expired or incorrect. Request a new one."),
                variant: "destructive",
            });
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-secondary/30 px-4 py-12", children: _jsxs("div", { className: "w-full max-w-md", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsxs("div", { className: "inline-flex items-center gap-2 mb-4", children: [_jsx(Scale, { className: "h-8 w-8 text-primary" }), _jsxs("span", { className: "text-2xl font-heading font-bold", children: [_jsx("span", { className: "text-primary", children: "NAB" }), "log."] })] }), _jsx("p", { className: "text-muted-foreground text-sm", children: "Sign in or create an account with a one-time code sent to your email." })] }), _jsxs("div", { className: "glass-card p-8", children: [stage === "form" && (_jsxs("form", { onSubmit: sendCode, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "text-xs font-medium text-muted-foreground mb-2 block", children: "Joining for the first time? Choose your account type" }), _jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsxs("button", { type: "button", onClick: () => setAccountRole("user"), className: `flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-all ${accountRole === "user"
                                                        ? "border-primary bg-primary/5 text-foreground"
                                                        : "border-border hover:border-primary/50"}`, children: [_jsx(ShieldCheck, { className: "h-4 w-4 text-primary fill-primary" }), _jsx("span", { className: "font-medium", children: "Reader" })] }), _jsxs("button", { type: "button", onClick: () => setAccountRole("arbitrator"), className: `flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-all ${accountRole === "arbitrator"
                                                        ? "border-amber-500 bg-amber-50 text-foreground dark:bg-amber-500/10"
                                                        : "border-border hover:border-amber-500/50"}`, children: [_jsx(Star, { className: "h-4 w-4 text-amber-500 fill-amber-500" }), _jsx("span", { className: "font-medium", children: "Arbitrator" })] })] }), _jsx("p", { className: "text-[11px] text-muted-foreground mt-2", children: "Both account types can publish posts and articles. This is just a profile label." })] }), _jsx(Input, { placeholder: "Display name (new accounts)", value: displayName, onChange: (e) => setDisplayName(e.target.value), maxLength: 100 }), _jsx(Input, { placeholder: "Username (new accounts)", value: username, onChange: (e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")), maxLength: 50 }), _jsx(Input, { type: "email", placeholder: "you@example.com", value: email, onChange: (e) => setEmail(e.target.value), autoComplete: "email", required: true }), _jsx(Button, { type: "submit", className: "w-full", disabled: loading, children: loading ? (_jsx(Loader2, { className: "h-4 w-4 animate-spin" })) : (_jsxs(_Fragment, { children: [_jsx(Mail, { className: "h-4 w-4" }), "Send 6-digit code"] })) })] })), stage === "code" && (_jsxs("form", { onSubmit: verifyCode, className: "space-y-4", children: [_jsxs("button", { type: "button", onClick: () => setStage("form"), className: "inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground", children: [_jsx(ArrowLeft, { className: "h-3 w-3" }), " Use a different email"] }), _jsxs("p", { className: "text-sm text-muted-foreground", children: ["Code sent to ", _jsx("span", { className: "text-foreground font-medium", children: email }), "."] }), _jsx(Input, { inputMode: "numeric", maxLength: 6, placeholder: "123456", value: otp, onChange: (e) => setOtp(e.target.value.replace(/\D/g, "")), autoComplete: "one-time-code", required: true }), _jsx(Button, { type: "submit", className: "w-full", disabled: loading || otp.length !== 6, children: loading ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : "Verify & continue" }), _jsx("button", { type: "button", onClick: (e) => sendCode(e), disabled: loading, className: "text-xs text-primary hover:underline w-full text-center", children: "Resend code" })] }))] })] }) }));
};
export default Auth;
