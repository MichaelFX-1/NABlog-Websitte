import { jsx as _jsx, jsxs as _jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useState, useEffect, useRef } from "https://esm.sh/react@18.3.1?target=es2020";
import { useParams, Link } from "https://esm.sh/react-router-dom@6.30.1?target=es2020&deps=react@18.3.1";
import Layout from "../components/Layout.js";
import { useAuth } from "../contexts/AuthContext.js";
import { supabase } from "../integrations/supabase/client.js";
import { useQuery, useMutation, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { Input } from "../components/ui/input.js";
import { Button } from "../components/ui/button.js";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover.js";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog.js";
import { Send, Loader2, Paperclip, Image as ImageIcon, Smile, Film, X } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
import { messageSchema, checkRateLimit, sanitizePlain, safeErrorMessage } from "../lib/security.js";
import { useToast } from "../hooks/use-toast.js";
import UserAvatar from "../components/UserAvatar.js";
const EMOJIS = ["😀", "😂", "😍", "🤔", "👍", "🙏", "🔥", "💚", "🎉", "👏", "😢", "😡", "✅", "❌", "⚖️", "📚", "💼", "🤝", "🌍", "🇳🇬"];
const MAX_IMAGE_MB = 5;
const MAX_FILE_MB = 15;
const Messages = () => {
    const { username } = useParams();
    const { user } = useAuth();
    const qc = useQueryClient();
    const { toast } = useToast();
    const [message, setMessage] = useState("");
    const [pendingImage, setPendingImage] = useState(null);
    const [pendingFile, setPendingFile] = useState(null);
    const [pendingGif, setPendingGif] = useState(null);
    const [gifDialogOpen, setGifDialogOpen] = useState(false);
    const [gifInput, setGifInput] = useState("");
    const [uploading, setUploading] = useState(false);
    const bottomRef = useRef(null);
    const imageInputRef = useRef(null);
    const fileInputRef = useRef(null);
    // Other user's profile
    const { data: otherProfile } = useQuery({
        queryKey: ["profile-by-username", username],
        queryFn: async () => {
            const { data } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role").eq("username", username).maybeSingle();
            return data;
        },
        enabled: !!username,
    });
    // Conversation
    const { data: messages, isLoading } = useQuery({
        queryKey: ["messages", user?.id, otherProfile?.user_id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("direct_messages")
                .select("*")
                .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherProfile.user_id}),and(sender_id.eq.${otherProfile.user_id},receiver_id.eq.${user.id})`)
                .order("created_at", { ascending: true });
            if (error)
                throw error;
            return data;
        },
        enabled: !!user && !!otherProfile?.user_id,
    });
    // Mark unread incoming as read whenever the conversation opens or new messages arrive
    useEffect(() => {
        if (!user || !otherProfile?.user_id || !messages)
            return;
        const unreadIds = messages
            .filter((m) => m.receiver_id === user.id && !m.read_at)
            .map((m) => m.id);
        if (unreadIds.length === 0)
            return;
        supabase
            .from("direct_messages")
            .update({ read_at: new Date().toISOString() })
            .in("id", unreadIds)
            .then(() => {
            qc.invalidateQueries({ queryKey: ["unread-dm-count", user.id] });
            qc.invalidateQueries({ queryKey: ["inbox", user.id] });
        });
    }, [messages, user?.id, otherProfile?.user_id, qc]);
    // Inbox (no specific user) — with unread counts per partner
    const { data: conversations } = useQuery({
        queryKey: ["inbox", user?.id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("direct_messages")
                .select("*")
                .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            const partners = new Map();
            data?.forEach((m) => {
                const partnerId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
                const cur = partners.get(partnerId) ?? { last: m, unread: 0 };
                const isUnreadIncoming = m.receiver_id === user.id && !m.read_at;
                partners.set(partnerId, {
                    last: cur.last ?? m,
                    unread: cur.unread + (isUnreadIncoming ? 1 : 0),
                });
            });
            const partnerIds = Array.from(partners.keys());
            if (partnerIds.length === 0)
                return [];
            const { data: profiles } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role").in("user_id", partnerIds);
            return partnerIds.map((id) => ({
                profile: profiles?.find((p) => p.user_id === id),
                lastMessage: partners.get(id).last,
                unread: partners.get(id).unread,
            }));
        },
        enabled: !!user && !username,
    });
    const sendMessage = useMutation({
        mutationFn: async () => {
            const hasAttachment = !!(pendingImage || pendingFile || pendingGif);
            const parsed = messageSchema.safeParse({ content: message, hasAttachment });
            if (!parsed.success)
                throw new Error(parsed.error.issues[0]?.message ?? "Invalid message");
            if (user.id === otherProfile.user_id)
                throw new Error("Cannot message yourself");
            const gate = await checkRateLimit("message", { resource_type: "user", resource_id: otherProfile.user_id });
            if (!gate.allowed)
                throw new Error("Slow down — too many messages.");
            setUploading(true);
            let image_url = null;
            let file_url = null;
            let file_name = null;
            let file_mime = null;
            let gif_url = pendingGif;
            try {
                if (pendingImage) {
                    if (pendingImage.size > MAX_IMAGE_MB * 1024 * 1024)
                        throw new Error(`Image too large (max ${MAX_IMAGE_MB}MB)`);
                    const ext = pendingImage.name.split(".").pop()?.slice(0, 8) || "jpg";
                    const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
                    const { error } = await supabase.storage.from("message-images").upload(path, pendingImage, {
                        contentType: pendingImage.type, upsert: false,
                    });
                    if (error)
                        throw new Error("Image upload failed");
                    const { data: signed } = await supabase.storage.from("message-images").createSignedUrl(path, 60 * 60 * 24 * 365);
                    image_url = signed?.signedUrl ?? path;
                }
                if (pendingFile) {
                    if (pendingFile.size > MAX_FILE_MB * 1024 * 1024)
                        throw new Error(`File too large (max ${MAX_FILE_MB}MB)`);
                    const safeName = pendingFile.name.replace(/[^\w.\-]/g, "_").slice(0, 80);
                    const path = `${user.id}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
                    const { error } = await supabase.storage.from("message-files").upload(path, pendingFile, {
                        contentType: pendingFile.type, upsert: false,
                    });
                    if (error)
                        throw new Error("File upload failed");
                    const { data: signed } = await supabase.storage.from("message-files").createSignedUrl(path, 60 * 60 * 24 * 365);
                    file_url = signed?.signedUrl ?? path;
                    file_name = pendingFile.name;
                    file_mime = pendingFile.type;
                }
            }
            finally {
                setUploading(false);
            }
            const { error } = await supabase.from("direct_messages").insert({
                sender_id: user.id,
                receiver_id: otherProfile.user_id,
                content: parsed.data.content || "",
                image_url,
                file_url,
                file_name,
                file_mime,
                gif_url,
            });
            if (error)
                throw new Error("Could not send message.");
        },
        onSuccess: () => {
            setMessage("");
            setPendingImage(null);
            setPendingFile(null);
            setPendingGif(null);
            qc.invalidateQueries({ queryKey: ["messages"] });
        },
        onError: (err) => toast({ title: "Error", description: safeErrorMessage(err), variant: "destructive" }),
    });
    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
    // Realtime new-message subscription
    useEffect(() => {
        if (!user || !otherProfile?.user_id)
            return;
        const channel = supabase
            .channel(`dm-${user.id}-${otherProfile.user_id}`)
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages" }, () => {
            qc.invalidateQueries({ queryKey: ["messages"] });
        })
            .subscribe();
        return () => { supabase.removeChannel(channel); };
    }, [user?.id, otherProfile?.user_id, qc]);
    if (!user) {
        return _jsx(Layout, { children: _jsx("div", { className: "container mx-auto px-4 py-20 text-center", children: _jsx("p", { children: "Please sign in to view messages." }) }) });
    }
    // ---- Inbox view ----
    if (!username) {
        return (_jsx(Layout, { children: _jsx("section", { className: "py-8 bg-background min-h-screen", children: _jsxs("div", { className: "container mx-auto px-4 max-w-2xl", children: [_jsx("h1", { className: "text-2xl font-heading font-bold mb-6", children: "Inbox" }), conversations?.length === 0 && _jsx("p", { className: "text-muted-foreground text-sm", children: "No messages yet." }), _jsx("div", { className: "space-y-2", children: conversations?.map((conv) => (_jsxs(Link, { to: `/messages/${conv.profile?.username}`, className: "glass-card p-4 flex items-center gap-3 hover-lift block", children: [_jsx(UserAvatar, { src: conv.profile?.avatar_url, alt: "", size: "md" }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("p", { className: `text-sm truncate ${conv.unread > 0 ? "font-bold" : "font-medium"}`, children: conv.profile?.display_name }), _jsx("p", { className: `text-xs truncate ${conv.unread > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`, children: conv.lastMessage?.content || (conv.lastMessage?.image_url ? "📷 Photo" : conv.lastMessage?.gif_url ? "🎞️ GIF" : conv.lastMessage?.file_url ? "📎 File" : "") })] }), _jsxs("div", { className: "flex flex-col items-end gap-1", children: [_jsx("span", { className: "text-xs text-muted-foreground", children: new Date(conv.lastMessage?.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric" }) }), conv.unread > 0 && (_jsx("span", { className: "min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center", children: conv.unread > 99 ? "99+" : conv.unread }))] })] }, conv.profile?.username))) })] }) }) }));
    }
    // ---- Conversation view ----
    const profileLink = otherProfile ? `/profile/${otherProfile.username}` : "#";
    const canSend = !uploading && (message.trim().length > 0 || !!pendingImage || !!pendingFile || !!pendingGif);
    return (_jsxs(Layout, { children: [_jsx("section", { className: "py-4 bg-background min-h-screen flex flex-col", children: _jsxs("div", { className: "container mx-auto px-4 max-w-2xl flex-1 flex flex-col", children: [_jsxs("div", { className: "glass-card p-4 flex items-center gap-3 mb-4", children: [_jsx(Link, { to: "/messages", className: "text-primary text-sm mr-2", children: "\u2190 Back" }), _jsxs(Link, { to: profileLink, className: "flex items-center gap-2 hover:opacity-80 transition-opacity flex-1 min-w-0", children: [_jsx(UserAvatar, { src: otherProfile?.avatar_url, alt: "", size: "sm" }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "font-medium text-sm truncate", children: otherProfile?.display_name }), _jsxs("div", { className: "text-xs text-muted-foreground truncate", children: ["@", otherProfile?.username] })] })] })] }), _jsxs("div", { className: "flex-1 overflow-y-auto space-y-3 mb-4 max-h-[60vh]", children: [isLoading && _jsx("div", { className: "flex justify-center py-8", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) }), messages?.map((m) => {
                                    const mine = m.sender_id === user.id;
                                    return (_jsxs("div", { className: `max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${mine
                                            ? "ml-auto bg-primary text-primary-foreground rounded-br-md"
                                            : "bg-secondary rounded-bl-md"}`, children: [m.image_url && (_jsx("img", { src: m.image_url, alt: "attachment", className: "rounded-lg mb-1.5 max-h-72 w-auto" })), m.gif_url && (_jsx("img", { src: m.gif_url, alt: "gif", className: "rounded-lg mb-1.5 max-h-60 w-auto" })), m.file_url && (_jsxs("a", { href: m.file_url, target: "_blank", rel: "noopener noreferrer", className: `flex items-center gap-2 px-3 py-2 rounded-lg mb-1.5 ${mine ? "bg-primary-foreground/15" : "bg-background/60"} hover:underline`, children: [_jsx(Paperclip, { className: "h-4 w-4" }), _jsx("span", { className: "text-xs truncate max-w-[200px]", children: m.file_name || "Attachment" })] })), m.content && _jsx("span", { className: "whitespace-pre-wrap", children: sanitizePlain(m.content) }), _jsxs("div", { className: `text-[10px] mt-1 flex items-center gap-1 ${mine ? "text-primary-foreground/60" : "text-muted-foreground"}`, children: [new Date(m.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }), mine && m.read_at && _jsx("span", { children: "\u00B7 Read" })] })] }, m.id));
                                }), _jsx("div", { ref: bottomRef })] }), (pendingImage || pendingFile || pendingGif) && (_jsxs("div", { className: "mb-2 flex flex-wrap gap-2", children: [pendingImage && (_jsxs("div", { className: "relative", children: [_jsx("img", { src: URL.createObjectURL(pendingImage), alt: "", className: "h-20 w-20 object-cover rounded-lg border" }), _jsx("button", { onClick: () => setPendingImage(null), className: "absolute -top-1 -right-1 bg-background border rounded-full p-0.5", children: _jsx(X, { className: "h-3 w-3" }) })] })), pendingGif && (_jsxs("div", { className: "relative", children: [_jsx("img", { src: pendingGif, alt: "", className: "h-20 w-20 object-cover rounded-lg border" }), _jsx("button", { onClick: () => setPendingGif(null), className: "absolute -top-1 -right-1 bg-background border rounded-full p-0.5", children: _jsx(X, { className: "h-3 w-3" }) })] })), pendingFile && (_jsxs("div", { className: "relative flex items-center gap-2 px-3 py-2 border rounded-lg bg-secondary text-xs", children: [_jsx(Paperclip, { className: "h-3 w-3" }), _jsx("span", { className: "truncate max-w-[160px]", children: pendingFile.name }), _jsx("button", { onClick: () => setPendingFile(null), className: "ml-1", children: _jsx(X, { className: "h-3 w-3" }) })] }))] })), _jsxs("div", { className: "flex gap-1.5 items-center", children: [_jsx("input", { ref: imageInputRef, type: "file", accept: "image/*", className: "hidden", onChange: (e) => { const f = e.target.files?.[0]; if (f)
                                        setPendingImage(f); e.target.value = ""; } }), _jsx("input", { ref: fileInputRef, type: "file", className: "hidden", onChange: (e) => { const f = e.target.files?.[0]; if (f)
                                        setPendingFile(f); e.target.value = ""; } }), _jsx(Button, { type: "button", variant: "ghost", size: "icon", onClick: () => imageInputRef.current?.click(), title: "Image", children: _jsx(ImageIcon, { className: "h-4 w-4" }) }), _jsx(Button, { type: "button", variant: "ghost", size: "icon", onClick: () => fileInputRef.current?.click(), title: "File", children: _jsx(Paperclip, { className: "h-4 w-4" }) }), _jsx(Button, { type: "button", variant: "ghost", size: "icon", onClick: () => setGifDialogOpen(true), title: "GIF", children: _jsx(Film, { className: "h-4 w-4" }) }), _jsxs(Popover, { children: [_jsx(PopoverTrigger, { asChild: true, children: _jsx(Button, { type: "button", variant: "ghost", size: "icon", title: "Emoji", children: _jsx(Smile, { className: "h-4 w-4" }) }) }), _jsx(PopoverContent, { className: "w-64 p-2", children: _jsx("div", { className: "grid grid-cols-8 gap-1", children: EMOJIS.map((e) => (_jsx("button", { type: "button", className: "text-xl hover:bg-secondary rounded p-1", onClick: () => setMessage((m) => m + e), children: e }, e))) }) })] }), _jsx(Input, { value: message, onChange: (e) => setMessage(e.target.value), placeholder: "Type a message...", onKeyDown: (e) => { if (e.key === "Enter" && canSend)
                                        sendMessage.mutate(); }, disabled: uploading }), _jsx(Button, { onClick: () => canSend && sendMessage.mutate(), disabled: !canSend, children: uploading ? _jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : _jsx(Send, { className: "h-4 w-4" }) })] })] }) }), _jsx(Dialog, { open: gifDialogOpen, onOpenChange: setGifDialogOpen, children: _jsxs(DialogContent, { children: [_jsx(DialogHeader, { children: _jsx(DialogTitle, { children: "Add a GIF" }) }), _jsx("p", { className: "text-xs text-muted-foreground", children: "Paste a public GIF URL (e.g. from Giphy or Tenor \u2014 right-click the GIF and \"Copy image address\")." }), _jsx(Input, { value: gifInput, onChange: (e) => setGifInput(e.target.value), placeholder: "https://media.giphy.com/.../giphy.gif", autoFocus: true }), _jsxs(DialogFooter, { children: [_jsx(Button, { variant: "ghost", onClick: () => { setGifDialogOpen(false); setGifInput(""); }, children: "Cancel" }), _jsx(Button, { onClick: () => {
                                        try {
                                            const url = new URL(gifInput.trim());
                                            if (!/^https?:$/.test(url.protocol))
                                                throw new Error();
                                            setPendingGif(url.toString());
                                            setGifDialogOpen(false);
                                            setGifInput("");
                                        }
                                        catch {
                                            toast({ title: "Invalid URL", description: "Please enter a valid http(s) URL.", variant: "destructive" });
                                        }
                                    }, disabled: !gifInput.trim(), children: "Add" })] })] }) })] }));
};
export default Messages;
