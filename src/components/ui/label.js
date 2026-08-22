import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import * as React from "https://esm.sh/react@18.3.1?target=es2020";
import * as LabelPrimitive from "https://esm.sh/@radix-ui/react-label@2.1.7?target=es2020&deps=react@18.3.1";
import { cva } from "https://esm.sh/class-variance-authority@0.7.1?target=es2020&deps=react@18.3.1";
import { cn } from "../../lib/utils.js";
const labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70");
const Label = React.forwardRef(({ className, ...props }, ref) => (_jsx(LabelPrimitive.Root, { ref: ref, className: cn(labelVariants(), className), ...props })));
Label.displayName = LabelPrimitive.Root.displayName;
export { Label };
