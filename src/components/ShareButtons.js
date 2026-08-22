import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { Share2, Linkedin, Twitter, Facebook, Link as LinkIcon } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { useToast } from "../hooks/use-toast.js";
const ShareButtons = ({ title, url }) => {
    const { toast } = useToast();
    const encodedTitle = encodeURIComponent(title);
    const encodedUrl = encodeURIComponent(url);
    const copyLink = () => {
        navigator.clipboard.writeText(url);
        toast({ title: "Link copied!", description: "Article link copied to clipboard." });
    };
    return (_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-sm text-muted-foreground flex items-center gap-1", children: [_jsx(Share2, { className: "h-4 w-4" }), " Share:"] }), _jsx("a", { href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`, target: "_blank", rel: "noopener noreferrer", className: "p-2 rounded-lg hover:bg-secondary transition-colors", title: "Share on Twitter", children: _jsx(Twitter, { className: "h-4 w-4" }) }), _jsx("a", { href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, target: "_blank", rel: "noopener noreferrer", className: "p-2 rounded-lg hover:bg-secondary transition-colors", title: "Share on LinkedIn", children: _jsx(Linkedin, { className: "h-4 w-4" }) }), _jsx("a", { href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, target: "_blank", rel: "noopener noreferrer", className: "p-2 rounded-lg hover:bg-secondary transition-colors", title: "Share on Facebook", children: _jsx(Facebook, { className: "h-4 w-4" }) }), _jsx("button", { onClick: copyLink, className: "p-2 rounded-lg hover:bg-secondary transition-colors", title: "Copy link", children: _jsx(LinkIcon, { className: "h-4 w-4" }) })] }));
};
export default ShareButtons;
