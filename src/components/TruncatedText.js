import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState } from "https://esm.sh/react@18.3.1?target=es2020";
/**
 * Twitter/X-style truncation: shows up to `limit` chars, then a "Read more"
 * action that either expands inline or navigates to a detail page.
 */
const TruncatedText = ({ text, limit = 280, className, href, onNavigate }) => {
    const [expanded, setExpanded] = useState(false);
    const isLong = text.length > limit;
    const display = !isLong || expanded ? text : text.slice(0, limit).trimEnd() + "…";
    let trigger = null;
    if (isLong && !expanded) {
        trigger = href ? (_jsx("a", { href: href, onClick: onNavigate, className: "ml-1 text-primary text-sm font-medium hover:underline", children: "Read more" })) : (_jsx("button", { type: "button", onClick: () => setExpanded(true), className: "ml-1 text-primary text-sm font-medium hover:underline", children: "Read more" }));
    }
    return (_jsxs("span", { className: className, children: [_jsx("span", { className: "whitespace-pre-wrap break-words", children: display }), trigger] }));
};
export default TruncatedText;
