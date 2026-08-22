import { jsx as _jsx, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { Navigate, useLocation } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { useAuth } from "../contexts/AuthContext.js";
import { Loader2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
/**
 * Route guard. Defense-in-depth alongside RLS policies enforced server-side.
 * - Unauthenticated → /auth
 * - Authenticated but unverified (when requireVerified) → /verify
 * - Wrong role → /
 */
const ProtectedRoute = ({ children, requireVerified = false, requireRole }) => {
    const { user, profile, isArbitrator, isAdmin, loading } = useAuth();
    const location = useLocation();
    if (loading) {
        return (_jsx("div", { className: "min-h-screen flex items-center justify-center", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) }));
    }
    if (!user) {
        return _jsx(Navigate, { to: "/auth", state: { from: location }, replace: true });
    }
    if (requireVerified) {
        const emailVerified = !!user.email_confirmed_at;
        const phoneVerified = !!profile?.phone_verified;
        if (!emailVerified && !phoneVerified) {
            return _jsx(Navigate, { to: "/verify", state: { from: location }, replace: true });
        }
    }
    if (requireRole === "admin" && !isAdmin) {
        return _jsx(Navigate, { to: "/", replace: true });
    }
    if (requireRole === "arbitrator" && !isArbitrator) {
        return _jsx(Navigate, { to: "/", replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
export default ProtectedRoute;
