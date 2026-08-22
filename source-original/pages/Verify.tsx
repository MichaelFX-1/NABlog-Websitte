import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ShieldCheck, LogOut } from "lucide-react";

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 px-4 py-12">
      <div className="w-full max-w-md glass-card p-8 text-center space-y-5">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10">
          {verified ? (
            <CheckCircle2 className="h-7 w-7 text-primary" />
          ) : (
            <ShieldCheck className="h-7 w-7 text-primary" />
          )}
        </div>
        <h1 className="text-xl font-heading font-bold">
          {verified ? "You're verified" : "Account verification"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {verified
            ? "Redirecting you to NABlog…"
            : "Your account isn't fully verified yet. Sign out and sign back in with your email — the one-time code will verify you automatically."}
        </p>
        {!verified && (
          <Button
            variant="outline"
            className="w-full"
            onClick={async () => {
              await signOut();
              navigate("/auth");
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign out and start over
          </Button>
        )}
      </div>
    </div>
  );
};

export default Verify;
