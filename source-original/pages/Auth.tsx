import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useToast } from "@/hooks/use-toast";
import { Scale, Mail, Loader2, ArrowLeft, Star, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  emailSchema,
  usernameSchema,
  displayNameSchema,
  otpCodeSchema,
  checkRateLimit,
  safeErrorMessage,
} from "@/lib/security";

type Stage = "form" | "code";
type AccountRole = "user" | "arbitrator";

/**
 * Passwordless email OTP auth (powered by Supabase / Lovable Cloud managed email).
 * Phone OTP was removed — Twilio integration was unreliable for the configured
 * region. Email + Google + Apple are the only sign-in surfaces now.
 *
 * Reader vs Arbitrator selector is kept at signup as a profile preference, but
 * BOTH roles can create posts AND articles — no role gates anywhere.
 */

const Auth = () => {
  const [stage, setStage] = useState<Stage>("form");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [accountRole, setAccountRole] = useState<AccountRole>("user");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // ---------- Send OTP ----------
  const sendCode = async (e: React.FormEvent) => {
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

      const meta: Record<string, string> = { role: accountRole };
      if (displayName.trim()) meta.display_name = displayName.trim();
      if (username.trim()) meta.username = username.trim().toLowerCase();

      const parsed = emailSchema.safeParse(email);
      if (!parsed.success) {
        toast({ title: "Invalid email", description: parsed.error.issues[0]?.message, variant: "destructive" });
        return;
      }
      const { error } = await supabase.auth.signInWithOtp({
        email: parsed.data,
        options: { data: meta, shouldCreateUser: true },
      });
      if (error) throw error;
      toast({ title: "Code sent", description: `Check ${parsed.data} for the 6-digit code.` });
      setStage("code");
    } catch (err) {
      toast({
        title: "Could not send code",
        description: safeErrorMessage(err, "Check the email format and try again."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // ---------- Verify OTP ----------
  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = otpCodeSchema.safeParse(otp);
    if (!parsed.success) {
      toast({ title: "Invalid code", description: parsed.error.issues[0]?.message, variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const parsedEmail = emailSchema.safeParse(email);
      if (!parsedEmail.success) throw new Error("Email is no longer valid.");
      const { error } = await supabase.auth.verifyOtp({
        email: parsedEmail.data,
        token: parsed.data,
        type: "email",
      });
      if (error) throw error;
      toast({ title: "Welcome to NABlog", description: "You're signed in." });
      navigate("/");
    } catch (err) {
      toast({
        title: "Verification failed",
        description: safeErrorMessage(err, "Code expired or incorrect. Request a new one."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // ---------- OAuth ----------
  const handleOAuth = async (provider: "google" | "apple") => {
    setLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast({ title: "Sign-in error", description: safeErrorMessage(result.error), variant: "destructive" });
      }
      if (result.redirected) return;
      navigate("/");
    } catch (err) {
      toast({ title: "Error", description: safeErrorMessage(err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Scale className="h-8 w-8 text-primary" />
            <span className="text-2xl font-heading font-bold">
              <span className="text-primary">NAB</span>log.
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            Sign in or create an account with a one-time code sent to your email.
          </p>
        </div>

        <div className="glass-card p-8">
          {stage === "form" && (
            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">
                  Joining for the first time? Choose your account type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccountRole("user")}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-all ${
                      accountRole === "user"
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4 text-primary fill-primary" />
                    <span className="font-medium">Reader</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountRole("arbitrator")}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-all ${
                      accountRole === "arbitrator"
                        ? "border-amber-500 bg-amber-50 text-foreground dark:bg-amber-500/10"
                        : "border-border hover:border-amber-500/50"
                    }`}
                  >
                    <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                    <span className="font-medium">Arbitrator</span>
                  </button>
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">
                  Both account types can publish posts and articles. This is just a profile label.
                </p>
              </div>

              <Input
                placeholder="Display name (new accounts)"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={100}
              />
              <Input
                placeholder="Username (new accounts)"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                maxLength={50}
              />

              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    Send 6-digit code
                  </>
                )}
              </Button>
            </form>
          )}

          {stage === "code" && (
            <form onSubmit={verifyCode} className="space-y-4">
              <button
                type="button"
                onClick={() => setStage("form")}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3 w-3" /> Use a different email
              </button>
              <p className="text-sm text-muted-foreground">
                Code sent to <span className="text-foreground font-medium">{email}</span>.
              </p>
              <Input
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                autoComplete="one-time-code"
                required
              />
              <Button type="submit" className="w-full" disabled={loading || otp.length !== 6}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify & continue"}
              </Button>
              <button
                type="button"
                onClick={(e) => sendCode(e as unknown as React.FormEvent)}
                disabled={loading}
                className="text-xs text-primary hover:underline w-full text-center"
              >
                Resend code
              </button>
            </form>
          )}

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or continue with</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => handleOAuth("google")} disabled={loading}>
              Google
            </Button>
            <Button variant="outline" onClick={() => handleOAuth("apple")} disabled={loading}>
              Apple
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
