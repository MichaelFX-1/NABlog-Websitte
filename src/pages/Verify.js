import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect } from "https://esm.sh/react@18.3.1?target=es2020";
import { useNavigate } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { useAuth } from "../contexts/AuthContext.js";
import { Button } from "../components/ui/button.js";
import { CheckCircle2, ShieldCheck, LogOut } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
/**
 * After removing phone OTP verification, every sign-in path (email OTP,
 * Google, Apple) returns an already-verified session. This page is now a
 * lightweight status screen for any edge case where a session is unverified.
 */
const Verify = () => {
    const { user, profile, signOut } = useAuth();
    const navigate = useNavigate();
    const emailVerified = !!user?.email_confirmed_at;
    const phoneVerified = !!profile?.phone_verified;
    const verified = emailVerified || phoneVerified;
    useEffect(() => {
        if (verified) {
            const t = setTimeout(() => navigate("/"), 600);
            return () => clearTimeout(t);
        }
    }, [verified, navigate]);
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-secondary/30 px-4 py-12", children: _jsxs("div", { className: "w-full max-w-md glass-card p-8 text-center space-y-5", children: [_jsx("div", { className: "inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10", children: verified ? (_jsx(CheckCircle2, { className: "h-7 w-7 text-primary" })) : (_jsx(ShieldCheck, { className: "h-7 w-7 text-primary" })) }), _jsx("h1", { className: "text-xl font-heading font-bold", children: verified ? "You're verified" : "Account verification" }), _jsx("p", { className: "text-sm text-muted-foreground", children: verified
                        ? "Redirecting you to NABlog…"
                        : "Your account isn't fully verified yet. Sign out and sign back in with your email — the one-time code will verify you automatically." }), !verified && (_jsxs(Button, { variant: "outline", className: "w-full", onClick: async () => {
                        await signOut();
                        navigate("/auth");
                    }, children: [_jsx(LogOut, { className: "h-4 w-4" }), "Sign out and start over"] }))] }) }));
};
export default Verify;
