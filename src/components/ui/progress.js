import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import * as React from "https://esm.sh/react@18.3.1?target=es2020";
import * as ProgressPrimitive from "https://esm.sh/@radix-ui/react-progress@1.1.7?target=es2020&deps=react@18.3.1";
import { cn } from "../../lib/utils.js";
const Progress = React.forwardRef(({ className, value, ...props }, ref) => (_jsx(ProgressPrimitive.Root, { ref: ref, className: cn("relative h-4 w-full overflow-hidden rounded-full bg-secondary", className), ...props, children: _jsx(ProgressPrimitive.Indicator, { className: "h-full w-full flex-1 bg-primary transition-all", style: { transform: `translateX(-${100 - (value || 0)}%)` } }) })));
Progress.displayName = ProgressPrimitive.Root.displayName;
export { Progress };
