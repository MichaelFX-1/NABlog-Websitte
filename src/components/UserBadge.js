import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { CheckCircle2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
/**
 * Verification badges:
 * - Arbitrator → gold tick (verified contributor)
 * - Reader/User → green tick (verified active reader)
 */
const UserBadge = ({ role, size = "sm" }) => {
    const dim = size === "sm" ? "h-4 w-4" : "h-5 w-5";
    const margin = size === "sm" ? "ml-1" : "ml-1.5";
    if (role === "arbitrator") {
        return (_jsx("span", { title: "Verified Arbitrator", className: `inline-flex items-center ${margin}`, children: _jsx(CheckCircle2, { className: `${dim} text-amber-500 fill-amber-500`, strokeWidth: 2.5, "aria-label": "Verified arbitrator" }) }));
    }
    return (_jsx("span", { title: "Verified Reader", className: `inline-flex items-center ${margin}`, children: _jsx(CheckCircle2, { className: `${dim} text-primary fill-primary`, strokeWidth: 2.5, "aria-label": "Verified reader" }) }));
};
export default UserBadge;
