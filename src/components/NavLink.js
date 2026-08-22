import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { NavLink as RouterNavLink } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { forwardRef } from "https://esm.sh/react@18.3.1?target=es2020";
import { cn } from "../lib/utils.js";
const NavLink = forwardRef(({ className, activeClassName, pendingClassName, to, ...props }, ref) => {
    return (_jsx(RouterNavLink, { ref: ref, to: to, className: ({ isActive, isPending }) => cn(className, isActive && activeClassName, isPending && pendingClassName), ...props }));
});
NavLink.displayName = "NavLink";
export { NavLink };
