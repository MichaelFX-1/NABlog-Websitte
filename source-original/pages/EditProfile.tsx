import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import UserAvatar from "@/components/UserAvatar";
import StorageImage from "@/components/StorageImage";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ImagePlus, Trash2, Save } from "lucide-react";

type FormState = {
  full_name: string;
  username: string;
  display_name: string;
  professional_title: string;
  organization: string;
  location: string;
  bio: string;
  website: string;
  portfolio: string;
  linkedin: string;
  twitter: string;
  facebook: string;
  instagram: string;
  github: string;
  contact_email: string;
  phone: string;
  whatsapp: string;
};

const empty: FormState = {
  full_name: "", username: "", display_name: "", professional_title: "",
  organization: "", location: "", bio: "", website: "", portfolio: "",
  linkedin: "", twitter: "", facebook: "", instagram: "", github: "",
  contact_email: "", phone: "", whatsapp: "",
};

const uploadImage = async (bucket: string, userId: string, file: File, name: string) => {
  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  const path = `${userId}/${name}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;
  return `${bucket}/${path}`;
};

const EditProfile = () => {
  const { user, profile, loading, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const avatarInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>(empty);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!profile) return;
    const p = profile as any;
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

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) return toast({ title: "Image files only", variant: "destructive" });
    if (file.size > 2 * 1024 * 1024) return toast({ title: "Max 2 MB", variant: "destructive" });
    try {
      const ref = await uploadImage("avatars", user.id, file, "avatar");
      setAvatarUrl(ref);
      toast({ title: "Photo staged — click Save to apply" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    }
  };

  const onCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) return toast({ title: "Image files only", variant: "destructive" });
    if (file.size > 5 * 1024 * 1024) return toast({ title: "Max 5 MB", variant: "destructive" });
    try {
      const ref = await uploadImage("avatars", user.id, file, "cover");
      setCoverUrl(ref);
      toast({ title: "Cover staged — click Save to apply" });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    }
  };

  const removeAvatar = () => setAvatarUrl(null);
  const removeCover = () => setCoverUrl(null);

  const save = async () => {
    if (!user) return;
    if (!form.username.trim() || !form.display_name.trim()) {
      return toast({ title: "Username and display name are required", variant: "destructive" });
    }
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username)) {
      return toast({ title: "Username must be 3–30 chars (letters, numbers, underscore)", variant: "destructive" });
    }
    setSaving(true);
    const payload: any = { ...form, avatar_url: avatarUrl, cover_url: coverUrl };
    const { error } = await supabase.from("profiles").update(payload).eq("user_id", user.id);
    setSaving(false);
    if (error) return toast({ title: "Save failed", description: error.message, variant: "destructive" });
    await refreshProfile();
    toast({ title: "Profile updated" });
    navigate(`/profile/${form.username}`);
  };

  if (loading || !profile) {
    return <Layout><div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></Layout>;
  }

  return (
    <Layout>
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <h1 className="text-2xl font-heading font-bold mb-6">Edit profile</h1>

          {/* Cover */}
          <div className="glass-card p-4 mb-6">
            <Label className="mb-2 block">Cover banner</Label>
            <div className="relative w-full h-40 sm:h-52 rounded-lg overflow-hidden bg-gradient-to-r from-primary/20 via-primary/10 to-secondary">
              {coverUrl && (
                <StorageImage
                  src={coverUrl}
                  bucketHint="avatars"
                  className="w-full h-full object-cover"
                  wrapperClassName="absolute inset-0 w-full h-full"
                />
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <input ref={coverInput} type="file" accept="image/*" className="hidden" onChange={onCover} />
              <Button type="button" variant="outline" size="sm" onClick={() => coverInput.current?.click()}>
                <ImagePlus className="h-4 w-4 mr-1.5" /> {coverUrl ? "Replace" : "Upload"} cover
              </Button>
              {coverUrl && (
                <Button type="button" variant="ghost" size="sm" onClick={removeCover}>
                  <Trash2 className="h-4 w-4 mr-1.5" /> Remove
                </Button>
              )}
            </div>
          </div>

          {/* Avatar */}
          <div className="glass-card p-4 mb-6 flex items-center gap-4">
            <UserAvatar src={avatarUrl} alt="You" size="xl" />
            <div className="flex flex-col gap-2">
              <Label>Profile photo</Label>
              <div className="flex gap-2">
                <input ref={avatarInput} type="file" accept="image/*" className="hidden" onChange={onAvatar} />
                <Button type="button" variant="outline" size="sm" onClick={() => avatarInput.current?.click()}>
                  <ImagePlus className="h-4 w-4 mr-1.5" /> {avatarUrl ? "Replace" : "Upload"}
                </Button>
                {avatarUrl && (
                  <Button type="button" variant="ghost" size="sm" onClick={removeAvatar}>
                    <Trash2 className="h-4 w-4 mr-1.5" /> Remove
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">JPG or PNG, up to 2 MB.</p>
            </div>
          </div>

          {/* Basics */}
          <div className="glass-card p-6 mb-6 space-y-4">
            <h2 className="font-heading font-semibold">Basic information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full name"><Input value={form.full_name} onChange={set("full_name")} maxLength={100} /></Field>
              <Field label="Username *"><Input value={form.username} onChange={set("username")} maxLength={30} /></Field>
              <Field label="Display name *"><Input value={form.display_name} onChange={set("display_name")} maxLength={60} /></Field>
              <Field label="Professional title"><Input value={form.professional_title} onChange={set("professional_title")} maxLength={100} placeholder="e.g. Arbitration Counsel" /></Field>
              <Field label="Organization"><Input value={form.organization} onChange={set("organization")} maxLength={100} /></Field>
              <Field label="Location"><Input value={form.location} onChange={set("location")} maxLength={100} placeholder="City, Country" /></Field>
            </div>
            <Field label="Bio"><Textarea value={form.bio} onChange={set("bio")} maxLength={500} rows={4} /></Field>
          </div>

          {/* Links */}
          <div className="glass-card p-6 mb-6 space-y-4">
            <h2 className="font-heading font-semibold">Links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Website"><Input value={form.website} onChange={set("website")} placeholder="https://…" /></Field>
              <Field label="Portfolio"><Input value={form.portfolio} onChange={set("portfolio")} placeholder="https://…" /></Field>
              <Field label="LinkedIn"><Input value={form.linkedin} onChange={set("linkedin")} placeholder="username or URL" /></Field>
              <Field label="Twitter / X"><Input value={form.twitter} onChange={set("twitter")} placeholder="@handle or URL" /></Field>
              <Field label="Facebook"><Input value={form.facebook} onChange={set("facebook")} placeholder="username or URL" /></Field>
              <Field label="Instagram"><Input value={form.instagram} onChange={set("instagram")} placeholder="@handle or URL" /></Field>
              <Field label="GitHub"><Input value={form.github} onChange={set("github")} placeholder="username or URL" /></Field>
            </div>
          </div>

          {/* Contact */}
          <div className="glass-card p-6 mb-6 space-y-4">
            <h2 className="font-heading font-semibold">Contact</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Contact email"><Input type="email" value={form.contact_email} onChange={set("contact_email")} /></Field>
              <Field label="Phone number"><Input type="tel" value={form.phone} onChange={set("phone")} placeholder="+234…" /></Field>
              <Field label="WhatsApp"><Input type="tel" value={form.whatsapp} onChange={set("whatsapp")} placeholder="+234…" /></Field>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Save className="h-4 w-4 mr-1.5" />}
              Save changes
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label className="text-xs">{label}</Label>
    {children}
  </div>
);

export default EditProfile;
