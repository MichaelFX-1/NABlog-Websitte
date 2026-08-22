import { CheckCircle2 } from "lucide-react";

interface UserBadgeProps {
  role: "arbitrator" | "user";
  size?: "sm" | "md";
}

/**
 * Verification badges:
 * - Arbitrator → gold tick (verified contributor)
 * - Reader/User → green tick (verified active reader)
 */
const UserBadge = ({ role, size = "sm" }: UserBadgeProps) => {
  const dim = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const margin = size === "sm" ? "ml-1" : "ml-1.5";

  if (role === "arbitrator") {
    return (
      <span title="Verified Arbitrator" className={`inline-flex items-center ${margin}`}>
        <CheckCircle2
          className={`${dim} text-amber-500 fill-amber-500`}
          strokeWidth={2.5}
          aria-label="Verified arbitrator"
        />
      </span>
    );
  }

  return (
    <span title="Verified Reader" className={`inline-flex items-center ${margin}`}>
      <CheckCircle2
        className={`${dim} text-primary fill-primary`}
        strokeWidth={2.5}
        aria-label="Verified reader"
      />
    </span>
  );
};

export default UserBadge;
