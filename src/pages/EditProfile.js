import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useEffect, useRef, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { useNavigate } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import UserAvatar from "../components/UserAvatar.js";
import StorageImage from "../components/StorageImage.js";
import { useAuth } from "../contexts/AuthContext.js";
import { supabase } from "../integrations/supabase/client.js";
import { useToast } from "../hooks/use-toast.js";
import { Button } from "../components/ui/button.js";
import { Input } from "../components/ui/input.js";
import { Label } from "../components/ui/label.js";
import { Textarea } from "../components/ui/textarea.js";
import { Loader2, ImagePlus, Trash2, Save } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const empty = {
    full_name: "", username: "", display_name: "", professional_title: "",
    organization: "", location: "", bio: "", website: "", portfolio: "",
    linkedin: "", twitter: "", facebook: "", instagram: "", github: "",
    contact_email: "", phone: "", whatsapp: "",
};
const uploadImage = async (bucket, userId, file, name) => {
    const ext = (file.name.split(".").pop() || "png").toLowerCase();
    const path = `${userId}/${name}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
        upsert: true,
        contentType: file.type,
    });
    if (error)
        throw error;
    return `${bucket}/${path}`;
};
const EditProfile = () => {
    const { user, profile, loading, refreshProfile } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();
    const avatarInput = useRef(null);
    const coverInput = useRef(null);
    const [form, setForm] = useState(empty);
    const [avatarUrl, setAvatarUrl] = useState(null);
    const [coverUrl, setCoverUrl] = useState(null);
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        if (!loading && !user)
            navigate("/auth");
    }, [loading, user, navigate]);
    useEffect(() => {
        if (!profile)
            return;
        const p = profile;
        setForm({
            full_name: p.full_name ?? "",
            username: p.username ?? "",
            display_name: p.display_name ?? "",
            professional_title: p.professional_title ?? "",
            organization: p.organization ?? "",
            location: p.location ?? "",
            bio: p.bio ?? "",
            website: p.website ?? "",
            portfolio: p.portfolio ?? "",
            linkedin: p.linkedin ?? "",
            twitter: p.twitter ?? "",
            facebook: p.facebook ?? "",
            instagram: p.instagram ?? "",
            github: p.github ?? "",
            contact_email: p.contact_email ?? "",
            phone: p.phone ?? "",
            whatsapp: p.whatsapp ?? "",
        });
        setAvatarUrl(p.avatar_url ?? null);
        setCoverUrl(p.cover_url ?? null);
    }, [profile]);
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
    const onAvatar = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !user)
            return;
        if (!file.type.startsWith("image/"))
            return toast({ title: "Image files only", variant: "destructive" });
        if (file.size > 2 * 1024 * 1024)
            return toast({ title: "Max 2 MB", variant: "destructive" });
        try {
            const ref = await uploadImage("avatars", user.id, file, "avatar");
            setAvatarUrl(ref);
            toast({ title: "Photo staged — click Save to apply" });
        }
        catch (err) {
            toast({ title: "Upload failed", description: err.message, variant: "destructive" });
        }
    };
    const onCover = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !user)
            return;
        if (!file.type.startsWith("image/"))
            return toast({ title: "Image files only", variant: "destructive" });
        if (file.size > 5 * 1024 * 1024)
            return toast({ title: "Max 5 MB", variant: "destructive" });
        try {
            const ref = await uploadImage("avatars", user.id, file, "cover");
            setCoverUrl(ref);
            toast({ title: "Cover staged — click Save to apply" });
        }
        catch (err) {
            toast({ title: "Upload failed", description: err.message, variant: "destructive" });
        }
    };
    const removeAvatar = () => setAvatarUrl(null);
    const removeCover = () => setCoverUrl(null);
    const save = async () => {
        if (!user)
            return;
        if (!form.username.trim() || !form.display_name.trim()) {
            return toast({ title: "Username and display name are required", variant: "destructive" });
        }
        if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username)) {
            return toast({ title: "Username must be 3–30 chars (letters, numbers, underscore)", variant: "destructive" });
        }
        setSaving(true);
        const payload = { ...form, avatar_url: avatarUrl, cover_url: coverUrl };
        const { error } = await supabase.from("profiles").update(payload).eq("user_id", user.id);
        setSaving(false);
        if (error)
            return toast({ title: "Save failed", description: error.message, variant: "destructive" });
        await refreshProfile();
        toast({ title: "Profile updated" });
        navigate(`/profile/${form.username}`);
    };
    if (loading || !profile) {
        return _jsx(Layout, { children: _jsx("div", { className: "flex justify-center py-32", children: _jsx(Loader2, { className: "h-8 w-8 animate-spin text-primary" }) }) });
    }
    return (_jsx(Layout, { children: _jsx("section", { className: "py-8 bg-background", children: _jsxs("div", { className: "container mx-auto px-4 max-w-3xl", children: [_jsx("h1", { className: "text-2xl font-heading font-bold mb-6", children: "Edit profile" }), _jsxs("div", { className: "glass-card p-4 mb-6", children: [_jsx(Label, { className: "mb-2 block", children: "Cover banner" }), _jsx("div", { className: "relative w-full h-40 sm:h-52 rounded-lg overflow-hidden bg-gradient-to-r from-primary/20 via-primary/10 to-secondary", children: coverUrl && (_jsx(StorageImage, { src: coverUrl, bucketHint: "avatars", className: "w-full h-full object-cover", wrapperClassName: "absolute inset-0 w-full h-full" })) }), _jsxs("div", { className: "mt-3 flex gap-2", children: [_jsx("input", { ref: coverInput, type: "file", accept: "image/*", className: "hidden", onChange: onCover }), _jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: () => coverInput.current?.click(), children: [_jsx(ImagePlus, { className: "h-4 w-4 mr-1.5" }), " ", coverUrl ? "Replace" : "Upload", " cover"] }), coverUrl && (_jsxs(Button, { type: "button", variant: "ghost", size: "sm", onClick: removeCover, children: [_jsx(Trash2, { className: "h-4 w-4 mr-1.5" }), " Remove"] }))] })] }), _jsxs("div", { className: "glass-card p-4 mb-6 flex items-center gap-4", children: [_jsx(UserAvatar, { src: avatarUrl, alt: "You", size: "xl" }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Label, { children: "Profile photo" }), _jsxs("div", { className: "flex gap-2", children: [_jsx("input", { ref: avatarInput, type: "file", accept: "image/*", className: "hidden", onChange: onAvatar }), _jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: () => avatarInput.current?.click(), children: [_jsx(ImagePlus, { className: "h-4 w-4 mr-1.5" }), " ", avatarUrl ? "Replace" : "Upload"] }), avatarUrl && (_jsxs(Button, { type: "button", variant: "ghost", size: "sm", onClick: removeAvatar, children: [_jsx(Trash2, { className: "h-4 w-4 mr-1.5" }), " Remove"] }))] }), _jsx("p", { className: "text-xs text-muted-foreground", children: "JPG or PNG, up to 2 MB." })] })] }), _jsxs("div", { className: "glass-card p-6 mb-6 space-y-4", children: [_jsx("h2", { className: "font-heading font-semibold", children: "Basic information" }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsx(Field, { label: "Full name", children: _jsx(Input, { value: form.full_name, onChange: set("full_name"), maxLength: 100 }) }), _jsx(Field, { label: "Username *", children: _jsx(Input, { value: form.username, onChange: set("username"), maxLength: 30 }) }), _jsx(Field, { label: "Display name *", children: _jsx(Input, { value: form.display_name, onChange: set("display_name"), maxLength: 60 }) }), _jsx(Field, { label: "Professional title", children: _jsx(Input, { value: form.professional_title, onChange: set("professional_title"), maxLength: 100, placeholder: "e.g. Arbitration Counsel" }) }), _jsx(Field, { label: "Organization", children: _jsx(Input, { value: form.organization, onChange: set("organization"), maxLength: 100 }) }), _jsx(Field, { label: "Location", children: _jsx(Input, { value: form.location, onChange: set("location"), maxLength: 100, placeholder: "City, Country" }) })] }), _jsx(Field, { label: "Bio", children: _jsx(Textarea, { value: form.bio, onChange: set("bio"), maxLength: 500, rows: 4 }) })] }), _jsxs("div", { className: "glass-card p-6 mb-6 space-y-4", children: [_jsx("h2", { className: "font-heading font-semibold", children: "Links" }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsx(Field, { label: "Website", children: _jsx(Input, { value: form.website, onChange: set("website"), placeholder: "https://\u2026" }) }), _jsx(Field, { label: "Portfolio", children: _jsx(Input, { value: form.portfolio, onChange: set("portfolio"), placeholder: "https://\u2026" }) }), _jsx(Field, { label: "LinkedIn", children: _jsx(Input, { value: form.linkedin, onChange: set("linkedin"), placeholder: "username or URL" }) }), _jsx(Field, { label: "Twitter / X", children: _jsx(Input, { value: form.twitter, onChange: set("twitter"), placeholder: "@handle or URL" }) }), _jsx(Field, { label: "Facebook", children: _jsx(Input, { value: form.facebook, onChange: set("facebook"), placeholder: "username or URL" }) }), _jsx(Field, { label: "Instagram", children: _jsx(Input, { value: form.instagram, onChange: set("instagram"), placeholder: "@handle or URL" }) }), _jsx(Field, { label: "GitHub", children: _jsx(Input, { value: form.github, onChange: set("github"), placeholder: "username or URL" }) })] })] }), _jsxs("div", { className: "glass-card p-6 mb-6 space-y-4", children: [_jsx("h2", { className: "font-heading font-semibold", children: "Contact" }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsx(Field, { label: "Contact email", children: _jsx(Input, { type: "email", value: form.contact_email, onChange: set("contact_email") }) }), _jsx(Field, { label: "Phone number", children: _jsx(Input, { type: "tel", value: form.phone, onChange: set("phone"), placeholder: "+234\u2026" }) }), _jsx(Field, { label: "WhatsApp", children: _jsx(Input, { type: "tel", value: form.whatsapp, onChange: set("whatsapp"), placeholder: "+234\u2026" }) })] })] }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx(Button, { variant: "outline", onClick: () => navigate(-1), children: "Cancel" }), _jsxs(Button, { onClick: save, disabled: saving, children: [saving ? _jsx(Loader2, { className: "h-4 w-4 mr-1.5 animate-spin" }) : _jsx(Save, { className: "h-4 w-4 mr-1.5" }), "Save changes"] })] })] }) }) }));
};
const Field = ({ label, children }) => (_jsxs("div", { className: "space-y-1.5", children: [_jsx(Label, { className: "text-xs", children: label }), children] }));
export default EditProfile;
