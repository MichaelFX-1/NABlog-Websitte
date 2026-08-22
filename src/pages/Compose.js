import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState, useRef } from "https://esm.sh/react@18.3.1?target=es2020";
import { useNavigate } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import { useAuth } from "../contexts/AuthContext.js";
import { supabase } from "../integrations/supabase/client.js";
import { useToast } from "../hooks/use-toast.js";
import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Loader2, ImagePlus, ArrowLeft } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import { articleSchema, checkRateLimit, safeErrorMessage } from "../lib/security.js";
const CATEGORIES = [
    "Arbitration Law",
    "International Arbitration",
    "ISDS",
    "ADR",
    "Employment Law",
    "Maritime Arbitration",
    "Construction Arbitration",
    "Oil & Gas Arbitration",
    "Sports Arbitration",
    "Technology",
    "Commercial Arbitration",
    "Investment Arbitration",
];
const TEMPLATES = {
    "Arbitration Law": `## Introduction\n\nProvide a brief overview of the arbitration law topic.\n\n## Legal Framework\n\nDiscuss the relevant statutes, regulations, and legal principles.\n\n## Key Issues\n\nIdentify and analyze the main legal issues.\n\n## Analysis\n\nProvide in-depth legal analysis with references to case law and scholarly works.\n\n## Conclusion\n\nSummarize your findings and provide recommendations.`,
    "International Arbitration": `## Introduction\n\nBrief overview of the international arbitration matter.\n\n## Jurisdictional Framework\n\nDiscuss applicable rules (UNCITRAL, ICC, ICSID, etc.).\n\n## Procedural Considerations\n\nAnalyze procedural aspects and their implications.\n\n## Substantive Analysis\n\nProvide detailed legal reasoning and comparative analysis.\n\n## Enforcement Considerations\n\nDiscuss enforcement under the New York Convention.\n\n## Conclusion`,
    default: `## Introduction\n\nProvide context and background for this article.\n\n## Background\n\nDiscuss relevant history and legal framework.\n\n## Analysis\n\nPresent your in-depth analysis with supporting references.\n\n## Implications\n\nDiscuss practical implications and future outlook.\n\n## Conclusion\n\nSummarize key takeaways and recommendations.`,
};
const Compose = () => {
    const { user, profile } = useAuth();
    const navigate = useNavigate();
    const { toast } = useToast();
    const fileInputRef = useRef(null);
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [content, setContent] = useState(TEMPLATES["Arbitration Law"]);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [publishing, setPublishing] = useState(false);
    if (!user) {
        return (_jsx(Layout, { children: _jsxs("div", { className: "container mx-auto px-4 py-20 text-center", children: [_jsx("h1", { className: "text-2xl font-heading font-bold mb-4", children: "Sign in required" }), _jsx("p", { className: "text-muted-foreground mb-4", children: "Please sign in to publish an article." }), _jsx(Link, { to: "/auth", className: "text-primary hover:underline", children: "Go to sign in \u2192" })] }) }));
    }
    const handleCategoryChange = (cat) => {
        setCategory(cat);
        setContent(TEMPLATES[cat] || TEMPLATES.default);
    };
    const handleImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };
    const handlePublish = async () => {
        // Client-side schema validation (server enforces too)
        const parsed = articleSchema.safeParse({ title, content, subject, category });
        if (!parsed.success) {
            toast({ title: "Invalid input", description: parsed.error.issues[0]?.message ?? "Check the form", variant: "destructive" });
            return;
        }
        if (!imageFile) {
            toast({ title: "Image required", description: "Please add a cover image for your article.", variant: "destructive" });
            return;
        }
        // Validate image: type + size
        if (!imageFile.type.startsWith("image/")) {
            toast({ title: "Invalid file", description: "Cover must be an image.", variant: "destructive" });
            return;
        }
        if (imageFile.size > 5 * 1024 * 1024) {
            toast({ title: "Image too large", description: "Max 5MB.", variant: "destructive" });
            return;
        }
        // Server-side rate limit (5 articles/hour)
        const gate = await checkRateLimit("article");
        if (!gate.allowed) {
            toast({ title: "Slow down", description: "You've posted too many articles recently. Try again later.", variant: "destructive" });
            return;
        }
        setPublishing(true);
        try {
            const ext = (imageFile.name.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "");
            const path = `${user.id}/${Date.now()}.${ext}`;
            const { error: uploadError } = await supabase.storage
                .from("article-images")
                .upload(path, imageFile, { contentType: imageFile.type });
            if (uploadError)
                throw uploadError;
            const { data: urlData } = supabase.storage.from("article-images").getPublicUrl(path);
            const slug = parsed.data.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "")
                .slice(0, 80) + "-" + Date.now().toString(36);
            // Server enforces user_id = auth.uid() via trigger; we still set it explicitly
            const { error } = await supabase.from("articles").insert({
                title: parsed.data.title,
                slug,
                excerpt: parsed.data.content.split("\n").find((l) => l.trim() && !l.startsWith("#"))?.slice(0, 200) || parsed.data.title,
                content: parsed.data.content,
                subject: parsed.data.subject || null,
                author: profile?.display_name || "Anonymous",
                category: parsed.data.category,
                image: urlData.publicUrl,
                user_id: user.id,
                published: true,
                featured: false,
            });
            if (error)
                throw error;
            toast({ title: "Published!", description: "Your article is now live." });
            navigate("/articles");
        }
        catch (err) {
            toast({ title: "Error", description: safeErrorMessage(err, "Could not publish."), variant: "destructive" });
        }
        finally {
            setPublishing(false);
        }
    };
    return (_jsx(Layout, { children: _jsx("section", { className: "py-12 bg-background", children: _jsxs("div", { className: "container mx-auto px-4 max-w-3xl", children: [_jsxs(Link, { to: "/", className: "inline-flex items-center gap-1 text-primary text-sm mb-6 hover:gap-2 transition-all", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " Back to Home"] }), _jsx("h1", { className: "text-3xl font-heading font-bold mb-8", children: "Compose Article" }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "Article Title *" }), _jsx(Input, { placeholder: "Enter a compelling title...", value: title, onChange: (e) => setTitle(e.target.value), className: "text-lg" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "Subject" }), _jsx(Input, { placeholder: "e.g., Enforcement of Arbitral Awards in Nigeria", value: subject, onChange: (e) => setSubject(e.target.value) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "Category *" }), _jsx("div", { className: "flex flex-wrap gap-2", children: CATEGORIES.map((cat) => (_jsx("button", { type: "button", onClick: () => handleCategoryChange(cat), className: `px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${category === cat
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-secondary hover:bg-primary/10 hover:text-primary"}`, children: cat }, cat))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "Cover Image * (mandatory)" }), _jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleImageSelect, className: "hidden" }), imagePreview ? (_jsxs("div", { className: "relative rounded-xl overflow-hidden border border-border", children: [_jsx("img", { src: imagePreview, alt: "Preview", className: "w-full h-48 object-cover" }), _jsx("button", { onClick: () => { setImageFile(null); setImagePreview(null); }, className: "absolute top-2 right-2 bg-background/80 backdrop-blur-sm rounded-full p-1.5 hover:bg-destructive hover:text-destructive-foreground transition-colors", children: "\u2715" })] })) : (_jsxs("button", { type: "button", onClick: () => fileInputRef.current?.click(), className: "w-full h-48 rounded-xl border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary transition-colors", children: [_jsx(ImagePlus, { className: "h-8 w-8" }), _jsx("span", { className: "text-sm font-medium", children: "Click to upload cover image" })] }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "Article Content *" }), _jsx("p", { className: "text-xs text-muted-foreground mb-2", children: "Use ## for headings, ### for subheadings. The template is pre-filled based on your category." }), _jsx("textarea", { value: content, onChange: (e) => setContent(e.target.value), rows: 20, className: "w-full px-4 py-3 rounded-lg border border-input bg-background text-sm font-mono focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-y" })] }), _jsxs("div", { className: "flex gap-3", children: [_jsx(Button, { onClick: handlePublish, disabled: publishing, className: "px-8", children: publishing ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : "Publish Article" }), _jsx(Button, { variant: "outline", onClick: () => navigate(-1), children: "Cancel" })] })] })] }) }) }));
};
export default Compose;
