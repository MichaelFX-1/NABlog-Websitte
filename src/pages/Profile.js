import { jsxs as _jsxs, jsx as _jsx, Fragment as _Fragment } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useRef } from "https://esm.sh/react@18.3.1?target=es2020";
import { useParams, Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import UserBadge from "../components/UserBadge.js";
import UserAvatar from "../components/UserAvatar.js";
import StorageImage from "../components/StorageImage.js";
import { useAuth } from "../contexts/AuthContext.js";
import { supabase } from "../integrations/supabase/client.js";
import { useQuery, useMutation, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { useToast } from "../hooks/use-toast.js";
import { Button } from "../components/ui/button.js";
import { Calendar, Loader2, ImagePlus, Pencil, Briefcase, MapPin, Building2, Globe, Linkedin, Twitter, Facebook, Instagram, Github, Mail, Phone, MessageCircle, } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import PostList from "../components/PostList.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs.js";
import { useTrustScore } from "../hooks/useTrustScore.js";
const TrustBadge = ({ userId }) => {
    const { data } = useTrustScore(userId);
    const score = data?.score ?? 50;
    const color = score >= 80 ? "bg-primary/15 text-primary" : score >= 50 ? "bg-amber-500/15 text-amber-600" : "bg-destructive/15 text-destructive";
    return _jsxs("span", { className: `px-2 py-0.5 rounded-full text-xs font-semibold ${color}`, children: ["Trust ", score] });
};
const Profile = () => {
    const { username } = useParams();
    const { user, profile: myProfile, refreshProfile } = useAuth();
    const { toast } = useToast();
    const qc = useQueryClient();
    const fileRef = useRef(null);
    // Fetch profile
    const { data: profile, isLoading } = useQuery({
        queryKey: ["profile", username],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("profiles")
                .select("id, user_id, username, display_name, avatar_url, cover_url, role, bio, professional_title, organization, location, website, portfolio, linkedin, twitter, facebook, instagram, github, phone_verified, created_at, updated_at")
                .eq("username", username)
                .single();
            if (error)
                throw error;
            return data;
        },
        enabled: !!username,
    });
    // Fetch user articles
    const { data: articles } = useQuery({
        queryKey: ["user-articles", profile?.user_id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("articles")
                .select("*")
                .eq("user_id", profile.user_id)
                .eq("published", true)
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            return data;
        },
        enabled: !!profile?.user_id,
    });
    // Followers/following counts
    const { data: followCounts } = useQuery({
        queryKey: ["follow-counts", profile?.user_id],
        queryFn: async () => {
            const [followers, following] = await Promise.all([
                supabase.from("follows").select("id", { count: "exact" }).eq("following_id", profile.user_id),
                supabase.from("follows").select("id", { count: "exact" }).eq("follower_id", profile.user_id),
            ]);
            return {
                followers: followers.count || 0,
                following: following.count || 0,
            };
        },
        enabled: !!profile?.user_id,
    });
    // Check if following
    const { data: isFollowing } = useQuery({
        queryKey: ["is-following", user?.id, profile?.user_id],
        queryFn: async () => {
            const { data } = await supabase
                .from("follows")
                .select("id")
                .eq("follower_id", user.id)
                .eq("following_id", profile.user_id)
                .maybeSingle();
            return !!data;
        },
        enabled: !!user && !!profile?.user_id && user.id !== profile?.user_id,
    });
    const toggleFollow = useMutation({
        mutationFn: async () => {
            if (!user || !profile)
                return;
            if (user.id === profile.user_id) {
                toast({ title: "You can't follow yourself", variant: "destructive" });
                return;
            }
            if (isFollowing) {
                const { error } = await supabase.from("follows").delete()
                    .eq("follower_id", user.id).eq("following_id", profile.user_id);
                if (error)
                    throw error;
            }
            else {
                const { error } = await supabase.from("follows").insert({
                    follower_id: user.id, following_id: profile.user_id,
                });
                if (error)
                    throw error;
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["is-following"] });
            qc.invalidateQueries({ queryKey: ["follow-counts"] });
        },
        onError: (e) => toast({ title: "Action failed", description: e.message, variant: "destructive" }),
    });
    const uploadAvatar = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !user)
            return;
        if (!file.type.startsWith("image/")) {
            toast({ title: "Invalid file", description: "Avatar must be an image.", variant: "destructive" });
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            toast({ title: "Image too large", description: "Avatars must be 2 MB or smaller.", variant: "destructive" });
            return;
        }
        const ext = (file.name.split(".").pop() || "png").toLowerCase();
        const path = `${user.id}/avatar-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
            .from("avatars")
            .upload(path, file, { upsert: true, contentType: file.type });
        if (upErr) {
            toast({ title: "Error", description: upErr.message, variant: "destructive" });
            return;
        }
        // Store as `bucket/path` so UserAvatar/StorageImage generates a signed URL
        // (bucket is private — public URLs return 401).
        await supabase.from("profiles").update({ avatar_url: `avatars/${path}` }).eq("user_id", user.id);
        await refreshProfile();
        qc.invalidateQueries({ queryKey: ["profile", username] });
        toast({ title: "Avatar updated!" });
    };
    const isOwnProfile = user?.id === profile?.user_id;
    if (isLoading) {
        return _jsx(Layout, { children: _jsx("div", { className: "flex justify-center py-32", children: _jsx(Loader2, { className: "h-8 w-8 animate-spin text-primary" }) }) });
    }
    if (!profile) {
        return _jsx(Layout, { children: _jsx("div", { className: "container mx-auto px-4 py-20 text-center", children: _jsx("h1", { className: "text-2xl font-heading font-bold", children: "User not found" }) }) });
    }
    const p = profile;
    const socials = [
        { key: "website", label: "Website", icon: Globe, value: p.website, href: (v) => v },
        { key: "portfolio", label: "Portfolio", icon: Globe, value: p.portfolio, href: (v) => v },
        { key: "linkedin", label: "LinkedIn", icon: Linkedin, value: p.linkedin, href: (v) => v.startsWith("http") ? v : `https://linkedin.com/in/${v}` },
        { key: "twitter", label: "Twitter/X", icon: Twitter, value: p.twitter, href: (v) => v.startsWith("http") ? v : `https://x.com/${v.replace(/^@/, "")}` },
        { key: "facebook", label: "Facebook", icon: Facebook, value: p.facebook, href: (v) => v.startsWith("http") ? v : `https://facebook.com/${v}` },
        { key: "instagram", label: "Instagram", icon: Instagram, value: p.instagram, href: (v) => v.startsWith("http") ? v : `https://instagram.com/${v.replace(/^@/, "")}` },
        { key: "github", label: "GitHub", icon: Github, value: p.github, href: (v) => v.startsWith("http") ? v : `https://github.com/${v}` },
    ];
    const contacts = [
        p.contact_email ? { icon: Mail, label: p.contact_email, href: `mailto:${p.contact_email}` } : null,
        p.phone ? { icon: Phone, label: p.phone, href: `tel:${p.phone}` } : null,
        p.whatsapp ? { icon: MessageCircle, label: p.whatsapp, href: `https://wa.me/${p.whatsapp.replace(/[^0-9]/g, "")}` } : null,
    ].filter(Boolean);
    return (_jsx(Layout, { children: _jsxs("section", { className: "pb-12 bg-background", children: [_jsx("div", { className: "w-full h-40 sm:h-56 bg-gradient-to-r from-primary/20 via-primary/10 to-secondary relative", children: p.cover_url && (_jsx(StorageImage, { src: p.cover_url, bucketHint: "avatars", className: "w-full h-full object-cover", wrapperClassName: "absolute inset-0 w-full h-full" })) }), _jsxs("div", { className: "container mx-auto px-4 max-w-3xl -mt-14", children: [_jsx("div", { className: "glass-card p-8", children: _jsxs("div", { className: "flex flex-col sm:flex-row gap-6 items-start", children: [_jsxs("div", { className: "relative flex-shrink-0 -mt-16", children: [_jsx("div", { className: "border-4 border-background shadow-lg rounded-full", children: _jsx(UserAvatar, { src: profile.avatar_url, alt: profile.display_name, size: "xl" }) }), isOwnProfile && (_jsxs(_Fragment, { children: [_jsx("input", { ref: fileRef, type: "file", accept: "image/*", onChange: uploadAvatar, className: "hidden" }), _jsx("button", { onClick: () => fileRef.current?.click(), className: "absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors", title: "Change photo", children: _jsx(ImagePlus, { className: "h-4 w-4" }) })] }))] }), _jsxs("div", { className: "flex-1 w-full", children: [_jsxs("div", { className: "flex items-start justify-between gap-2 flex-wrap", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [_jsx("h1", { className: "text-2xl font-heading font-bold", children: profile.display_name }), _jsx(UserBadge, { role: profile.role, size: "md" }), profile.role === "arbitrator" && (_jsx("span", { className: "px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium", children: "Creator" })), _jsx(TrustBadge, { userId: profile.user_id })] }), _jsxs("p", { className: "text-muted-foreground text-sm", children: ["@", profile.username] })] }), isOwnProfile && (_jsx(Link, { to: "/profile/edit", children: _jsxs(Button, { variant: "outline", size: "sm", children: [_jsx(Pencil, { className: "h-3.5 w-3.5 mr-1.5" }), " Edit profile"] }) }))] }), (p.professional_title || p.organization || p.location) && (_jsxs("div", { className: "mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground", children: [p.professional_title && (_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Briefcase, { className: "h-3.5 w-3.5" }), p.professional_title] })), p.organization && (_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(Building2, { className: "h-3.5 w-3.5" }), p.organization] })), p.location && (_jsxs("span", { className: "inline-flex items-center gap-1.5", children: [_jsx(MapPin, { className: "h-3.5 w-3.5" }), p.location] }))] })), profile.bio && _jsx("p", { className: "mt-3 text-sm", children: profile.bio }), (socials.some((s) => s.value) || contacts.length > 0) && (_jsxs("div", { className: "mt-3 flex flex-wrap gap-2", children: [socials.filter((s) => !!s.value).map((s) => {
                                                        const Icon = s.icon;
                                                        return (_jsxs("a", { href: s.href(s.value), target: "_blank", rel: "noopener noreferrer", className: "inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-border hover:bg-secondary transition-colors", title: s.label, children: [_jsx(Icon, { className: "h-3.5 w-3.5" }), " ", s.label] }, s.key));
                                                    }), contacts.map((c, i) => {
                                                        const Icon = c.icon;
                                                        return (_jsxs("a", { href: c.href, target: c.href.startsWith("http") ? "_blank" : undefined, rel: "noopener noreferrer", className: "inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-border hover:bg-secondary transition-colors", children: [_jsx(Icon, { className: "h-3.5 w-3.5" }), " ", c.label] }, i));
                                                    })] })), _jsxs("div", { className: "flex items-center gap-6 mt-4 text-sm", children: [_jsxs("div", { children: [_jsx("span", { className: "font-bold text-foreground", children: followCounts?.followers ?? 0 }), " ", _jsx("span", { className: "text-muted-foreground", children: "Followers" })] }), _jsxs("div", { children: [_jsx("span", { className: "font-bold text-foreground", children: followCounts?.following ?? 0 }), " ", _jsx("span", { className: "text-muted-foreground", children: "Following" })] }), _jsxs("div", { children: [_jsx("span", { className: "font-bold text-foreground", children: articles?.length ?? 0 }), " ", _jsx("span", { className: "text-muted-foreground", children: "Articles" })] })] }), !isOwnProfile && user && (_jsxs("div", { className: "mt-4 flex gap-2", children: [_jsx(Button, { onClick: () => toggleFollow.mutate(), variant: isFollowing ? "outline" : "default", size: "sm", children: isFollowing ? "Unfollow" : "Follow" }), _jsx(Link, { to: `/messages/${profile.username}`, children: _jsx(Button, { variant: "outline", size: "sm", children: "Message" }) })] }))] })] }) }), _jsxs(Tabs, { defaultValue: "posts", className: "mt-10", children: [_jsxs(TabsList, { className: "grid w-full grid-cols-2", children: [_jsx(TabsTrigger, { value: "posts", children: "Posts" }), _jsx(TabsTrigger, { value: "articles", children: "Articles" })] }), _jsx(TabsContent, { value: "posts", className: "mt-6", children: _jsx(PostList, { authorId: profile.user_id, typeFilter: "post", emptyMessage: "No posts yet." }) }), _jsxs(TabsContent, { value: "articles", className: "mt-6 space-y-4", children: [_jsx(PostList, { authorId: profile.user_id, typeFilter: "article", emptyMessage: "No article posts yet." }), articles && articles.length > 0 && (_jsxs(_Fragment, { children: [_jsx("h3", { className: "text-sm font-medium text-muted-foreground pt-4", children: "Long-form articles" }), articles.map((a) => (_jsx(Link, { to: `/articles/${a.slug}`, className: "glass-card p-5 hover-lift block group", children: _jsxs("div", { className: "flex gap-4", children: [a.image && (_jsx(StorageImage, { src: a.image, bucketHint: "article-images", className: "w-full h-full object-cover", wrapperClassName: "w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 aspect-square" })), _jsxs("div", { children: [_jsx("span", { className: "inline-block px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-1", children: a.category }), _jsx("h3", { className: "font-heading font-semibold group-hover:text-primary transition-colors line-clamp-1", children: a.title }), _jsxs("div", { className: "flex items-center gap-4 mt-2 text-xs text-muted-foreground", children: [_jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Calendar, { className: "h-3 w-3" }), new Date(a.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })] }), _jsxs("span", { children: ["\uD83D\uDC41 ", a.views_count, " views"] }), _jsxs("span", { children: ["\u2764\uFE0F ", a.likes_count, " likes"] })] })] })] }) }, a.id)))] }))] })] })] })] }) }));
};
export default Profile;
