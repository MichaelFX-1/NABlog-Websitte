import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import * as React from "https://esm.sh/react@18.3.1?target=es2020";
import * as SeparatorPrimitive from "https://esm.sh/@radix-ui/react-separator@1.1.7?target=es2020&deps=react@18.3.1";
import { cn } from "../../lib/utils.js";
const Separator = React.forwardRef(({ className, orientation = "horizontal", decorative = true, ...props }, ref) => (_jsx(SeparatorPrimitive.Root, { ref: ref, decorative: decorative, orientation: orientation, className: cn("shrink-0 bg-border", orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]", className), ...props })));
Separator.displayName = SeparatorPrimitive.Root.displayName;
export { Separator };
