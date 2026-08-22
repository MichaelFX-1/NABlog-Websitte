import { clsx } from "https://esm.sh/clsx@2.1.1?target=es2020&deps=react@18.3.1";
import { twMerge } from "https://esm.sh/tailwind-merge@2.6.0?target=es2020&deps=react@18.3.1";
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
