import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Send, User as UserIcon, Loader2, Paperclip, Image as ImageIcon, Smile, Film, X } from "lucide-react";
import { messageSchema, checkRateLimit, sanitizePlain, safeErrorMessage } from "@/lib/security";
import { useToast } from "@/hooks/use-toast";
import UserAvatar from "@/components/UserAvatar";

const EMOJIS = ["😀","😂","😍","🤔","👍","🙏","🔥","💚","🎉","👏","😢","😡","✅","❌","⚖️","📚","💼","🤝","🌍","🇳🇬"];
const MAX_IMAGE_MB = 5;
const MAX_FILE_MB = 15;

const Messages = () => {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingGif, setPendingGif] = useState<string | null>(null);
  const [gifDialogOpen, setGifDialogOpen] = useState(false);
  const [gifInput, setGifInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        .or(`and(sender_id.eq.${user!.id},receiver_id.eq.${otherProfile!.user_id}),and(sender_id.eq.${otherProfile!.user_id},receiver_id.eq.${user!.id})`)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!otherProfile?.user_id,
  });

  // Mark unread incoming as read whenever the conversation opens or new messages arrive
  useEffect(() => {
    if (!user || !otherProfile?.user_id || !messages) return;
    const unreadIds = messages
      .filter((m: any) => m.receiver_id === user.id && !m.read_at)
      .map((m: any) => m.id);
    if (unreadIds.length === 0) return;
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
        .or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`)
        .order("created_at", { ascending: false });
      if (error) throw error;
      const partners = new Map<string, { last: any; unread: number }>();
      data?.forEach((m: any) => {
        const partnerId = m.sender_id === user!.id ? m.receiver_id : m.sender_id;
        const cur = partners.get(partnerId) ?? { last: m, unread: 0 };
        const isUnreadIncoming = m.receiver_id === user!.id && !m.read_at;
        partners.set(partnerId, {
          last: cur.last ?? m,
          unread: cur.unread + (isUnreadIncoming ? 1 : 0),
        });
      });
      const partnerIds = Array.from(partners.keys());
      if (partnerIds.length === 0) return [];
      const { data: profiles } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role").in("user_id", partnerIds);
      return partnerIds.map((id) => ({
        profile: profiles?.find((p) => p.user_id === id),
        lastMessage: partners.get(id)!.last,
        unread: partners.get(id)!.unread,
      }));
    },
    enabled: !!user && !username,
  });

  const sendMessage = useMutation({
    mutationFn: async () => {
      const hasAttachment = !!(pendingImage || pendingFile || pendingGif);
      const parsed = messageSchema.safeParse({ content: message, hasAttachment });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid message");
      if (user!.id === otherProfile!.user_id) throw new Error("Cannot message yourself");
      const gate = await checkRateLimit("message", { resource_type: "user", resource_id: otherProfile!.user_id });
      if (!gate.allowed) throw new Error("Slow down — too many messages.");

      setUploading(true);
      let image_url: string | null = null;
      let file_url: string | null = null;
      let file_name: string | null = null;
      let file_mime: string | null = null;
      let gif_url: string | null = pendingGif;

      try {
        if (pendingImage) {
          if (pendingImage.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`Image too large (max ${MAX_IMAGE_MB}MB)`);
          const ext = pendingImage.name.split(".").pop()?.slice(0, 8) || "jpg";
          const path = `${user!.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
          const { error } = await supabase.storage.from("message-images").upload(path, pendingImage, {
            contentType: pendingImage.type, upsert: false,
          });
          if (error) throw new Error("Image upload failed");
          const { data: signed } = await supabase.storage.from("message-images").createSignedUrl(path, 60 * 60 * 24 * 365);
          image_url = signed?.signedUrl ?? path;
        }
        if (pendingFile) {
          if (pendingFile.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`File too large (max ${MAX_FILE_MB}MB)`);
          const safeName = pendingFile.name.replace(/[^\w.\-]/g, "_").slice(0, 80);
          const path = `${user!.id}/${Date.now()}-${crypto.randomUUID()}-${safeName}`;
          const { error } = await supabase.storage.from("message-files").upload(path, pendingFile, {
            contentType: pendingFile.type, upsert: false,
          });
          if (error) throw new Error("File upload failed");
          const { data: signed } = await supabase.storage.from("message-files").createSignedUrl(path, 60 * 60 * 24 * 365);
          file_url = signed?.signedUrl ?? path;
          file_name = pendingFile.name;
          file_mime = pendingFile.type;
        }
      } finally {
        setUploading(false);
      }

      const { error } = await supabase.from("direct_messages").insert({
        sender_id: user!.id,
        receiver_id: otherProfile!.user_id,
        content: parsed.data.content || "",
        image_url,
        file_url,
        file_name,
        file_mime,
        gif_url,
      });
      if (error) throw new Error("Could not send message.");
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
    if (!user || !otherProfile?.user_id) return;
    const channel = supabase
      .channel(`dm-${user.id}-${otherProfile.user_id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages" }, () => {
        qc.invalidateQueries({ queryKey: ["messages"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id, otherProfile?.user_id, qc]);

  if (!user) {
    return <Layout><div className="container mx-auto px-4 py-20 text-center"><p>Please sign in to view messages.</p></div></Layout>;
  }

  // ---- Inbox view ----
  if (!username) {
    return (
      <Layout>
        <section className="py-8 bg-background min-h-screen">
          <div className="container mx-auto px-4 max-w-2xl">
            <h1 className="text-2xl font-heading font-bold mb-6">Inbox</h1>
            {conversations?.length === 0 && <p className="text-muted-foreground text-sm">No messages yet.</p>}
            <div className="space-y-2">
              {conversations?.map((conv) => (
                <Link
                  key={conv.profile?.username}
                  to={`/messages/${conv.profile?.username}`}
                  className="glass-card p-4 flex items-center gap-3 hover-lift block"
                >
                  <UserAvatar src={conv.profile?.avatar_url} alt="" size="md" />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm truncate ${conv.unread > 0 ? "font-bold" : "font-medium"}`}>
                      {conv.profile?.display_name}
                    </p>
                    <p className={`text-xs truncate ${conv.unread > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                      {conv.lastMessage?.content || (conv.lastMessage?.image_url ? "📷 Photo" : conv.lastMessage?.gif_url ? "🎞️ GIF" : conv.lastMessage?.file_url ? "📎 File" : "")}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs text-muted-foreground">
                      {new Date(conv.lastMessage?.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric" })}
                    </span>
                    {conv.unread > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                        {conv.unread > 99 ? "99+" : conv.unread}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </Layout>
    );
  }

  // ---- Conversation view ----
  const profileLink = otherProfile ? `/profile/${otherProfile.username}` : "#";
  const canSend = !uploading && (message.trim().length > 0 || !!pendingImage || !!pendingFile || !!pendingGif);

  return (
    <Layout>
      <section className="py-4 bg-background min-h-screen flex flex-col">
        <div className="container mx-auto px-4 max-w-2xl flex-1 flex flex-col">
          {/* Header — clickable to profile */}
          <div className="glass-card p-4 flex items-center gap-3 mb-4">
            <Link to="/messages" className="text-primary text-sm mr-2">← Back</Link>
            <Link to={profileLink} className="flex items-center gap-2 hover:opacity-80 transition-opacity flex-1 min-w-0">
              <UserAvatar src={otherProfile?.avatar_url} alt="" size="sm" />
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{otherProfile?.display_name}</div>
                <div className="text-xs text-muted-foreground truncate">@{otherProfile?.username}</div>
              </div>
            </Link>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 mb-4 max-h-[60vh]">
            {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
            {messages?.map((m: any) => {
              const mine = m.sender_id === user.id;
              return (
                <div
                  key={m.id}
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                    mine
                      ? "ml-auto bg-primary text-primary-foreground rounded-br-md"
                      : "bg-secondary rounded-bl-md"
                  }`}
                >
                  {m.image_url && (
                    <img src={m.image_url} alt="attachment" className="rounded-lg mb-1.5 max-h-72 w-auto" />
                  )}
                  {m.gif_url && (
                    <img src={m.gif_url} alt="gif" className="rounded-lg mb-1.5 max-h-60 w-auto" />
                  )}
                  {m.file_url && (
                    <a
                      href={m.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg mb-1.5 ${mine ? "bg-primary-foreground/15" : "bg-background/60"} hover:underline`}
                    >
                      <Paperclip className="h-4 w-4" />
                      <span className="text-xs truncate max-w-[200px]">{m.file_name || "Attachment"}</span>
                    </a>
                  )}
                  {m.content && <span className="whitespace-pre-wrap">{sanitizePlain(m.content)}</span>}
                  <div className={`text-[10px] mt-1 flex items-center gap-1 ${mine ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                    {new Date(m.created_at).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })}
                    {mine && m.read_at && <span>· Read</span>}
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Pending attachment previews */}
          {(pendingImage || pendingFile || pendingGif) && (
            <div className="mb-2 flex flex-wrap gap-2">
              {pendingImage && (
                <div className="relative">
                  <img src={URL.createObjectURL(pendingImage)} alt="" className="h-20 w-20 object-cover rounded-lg border" />
                  <button onClick={() => setPendingImage(null)} className="absolute -top-1 -right-1 bg-background border rounded-full p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {pendingGif && (
                <div className="relative">
                  <img src={pendingGif} alt="" className="h-20 w-20 object-cover rounded-lg border" />
                  <button onClick={() => setPendingGif(null)} className="absolute -top-1 -right-1 bg-background border rounded-full p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {pendingFile && (
                <div className="relative flex items-center gap-2 px-3 py-2 border rounded-lg bg-secondary text-xs">
                  <Paperclip className="h-3 w-3" />
                  <span className="truncate max-w-[160px]">{pendingFile.name}</span>
                  <button onClick={() => setPendingFile(null)} className="ml-1">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Composer */}
          <div className="flex gap-1.5 items-center">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) setPendingImage(f); e.target.value = ""; }}
            />
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) setPendingFile(f); e.target.value = ""; }}
            />
            <Button type="button" variant="ghost" size="icon" onClick={() => imageInputRef.current?.click()} title="Image">
              <ImageIcon className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} title="File">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => setGifDialogOpen(true)} title="GIF">
              <Film className="h-4 w-4" />
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button type="button" variant="ghost" size="icon" title="Emoji">
                  <Smile className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-2">
                <div className="grid grid-cols-8 gap-1">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      className="text-xl hover:bg-secondary rounded p-1"
                      onClick={() => setMessage((m) => m + e)}
                    >{e}</button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              onKeyDown={(e) => { if (e.key === "Enter" && canSend) sendMessage.mutate(); }}
              disabled={uploading}
            />
            <Button onClick={() => canSend && sendMessage.mutate()} disabled={!canSend}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </section>

      {/* GIF dialog (paste any image/GIF URL — Tenor/Giphy/etc) */}
      <Dialog open={gifDialogOpen} onOpenChange={setGifDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a GIF</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">Paste a public GIF URL (e.g. from Giphy or Tenor — right-click the GIF and "Copy image address").</p>
          <Input
            value={gifInput}
            onChange={(e) => setGifInput(e.target.value)}
            placeholder="https://media.giphy.com/.../giphy.gif"
            autoFocus
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setGifDialogOpen(false); setGifInput(""); }}>Cancel</Button>
            <Button
              onClick={() => {
                try {
                  const url = new URL(gifInput.trim());
                  if (!/^https?:$/.test(url.protocol)) throw new Error();
                  setPendingGif(url.toString());
                  setGifDialogOpen(false);
                  setGifInput("");
                } catch {
                  toast({ title: "Invalid URL", description: "Please enter a valid http(s) URL.", variant: "destructive" });
                }
              }}
              disabled={!gifInput.trim()}
            >Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Messages;
