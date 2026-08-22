import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import * as React from "https://esm.sh/react@18.3.1?target=es2020";
import * as RadioGroupPrimitive from "https://esm.sh/@radix-ui/react-radio-group@1.3.7?target=es2020&deps=react@18.3.1";
import { Circle } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { cn } from "../../lib/utils.js";
const RadioGroup = React.forwardRef(({ className, ...props }, ref) => {
    return _jsx(RadioGroupPrimitive.Root, { className: cn("grid gap-2", className), ...props, ref: ref });
});
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;
const RadioGroupItem = React.forwardRef(({ className, ...props }, ref) => {
    return (_jsx(RadioGroupPrimitive.Item, { ref: ref, className: cn("aspect-square h-4 w-4 rounded-full border border-primary text-primary ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className), ...props, children: _jsx(RadioGroupPrimitive.Indicator, { className: "flex items-center justify-center", children: _jsx(Circle, { className: "h-2.5 w-2.5 fill-current text-current" }) }) }));
});
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;
export { RadioGroup, RadioGroupItem };
