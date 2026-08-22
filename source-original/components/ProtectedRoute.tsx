import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
  /** When true, also requires the user to have verified email OR phone. */
  requireVerified?: boolean;
  /** When set, requires the user to have one of these roles. */
  requireRole?: "arbitrator" | "admin";
}

/**
 * Route guard. Defense-in-depth alongside RLS policies enforced server-side.
 * - Unauthenticated → /auth
 * - Authenticated but unverified (when requireVerified) → /verify
 * - Wrong role → /
 */
const ProtectedRoute = ({ children, requireVerified = false, requireRole }: ProtectedRouteProps) => {
  const { user, profile, isArbitrator, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (requireVerified) {
    const emailVerified = !!user.email_confirmed_at;
    const phoneVerified = !!profile?.phone_verified;
    if (!emailVerified && !phoneVerified) {
      return <Navigate to="/verify" state={{ from: location }} replace />;
    }
  }

  if (requireRole === "admin" && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  if (requireRole === "arbitrator" && !isArbitrator) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
