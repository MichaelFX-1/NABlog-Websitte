import { useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import UserBadge from "@/components/UserBadge";
import UserAvatar from "@/components/UserAvatar";
import StorageImage from "@/components/StorageImage";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Calendar, User, Loader2, ImagePlus, Pencil, Briefcase, MapPin, Building2,
  Globe, Linkedin, Twitter, Facebook, Instagram, Github, Mail, Phone, MessageCircle,
} from "lucide-react";
import PostList from "@/components/PostList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTrustScore } from "@/hooks/useTrustScore";

const TrustBadge = ({ userId }: { userId: string }) => {
  const { data } = useTrustScore(userId);
  const score = data?.score ?? 50;
  const color = score >= 80 ? "bg-primary/15 text-primary" : score >= 50 ? "bg-amber-500/15 text-amber-600" : "bg-destructive/15 text-destructive";
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>Trust {score}</span>;
};

const Profile = () => {
  const { username } = useParams<{ username: string }>();
  const { user, profile: myProfile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  // Fetch profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile", username],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, user_id, username, display_name, avatar_url, cover_url, role, bio, professional_title, organization, location, website, portfolio, linkedin, twitter, facebook, instagram, github, phone_verified, created_at, updated_at")
        .eq("username", username)
        .single();
      if (error) throw error;
      return data as any;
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
        .eq("user_id", profile!.user_id)
        .eq("published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.user_id,
  });

  // Followers/following counts
  const { data: followCounts } = useQuery({
    queryKey: ["follow-counts", profile?.user_id],
    queryFn: async () => {
      const [followers, following] = await Promise.all([
        supabase.from("follows").select("id", { count: "exact" }).eq("following_id", profile!.user_id),
        supabase.from("follows").select("id", { count: "exact" }).eq("follower_id", profile!.user_id),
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
        .eq("follower_id", user!.id)
        .eq("following_id", profile!.user_id)
        .maybeSingle();
      return !!data;
    },
    enabled: !!user && !!profile?.user_id && user.id !== profile?.user_id,
  });

  const toggleFollow = useMutation({
    mutationFn: async () => {
      if (!user || !profile) return;
      if (user.id === profile.user_id) {
        toast({ title: "You can't follow yourself", variant: "destructive" });
        return;
      }
      if (isFollowing) {
        const { error } = await supabase.from("follows").delete()
          .eq("follower_id", user.id).eq("following_id", profile.user_id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("follows").insert({
          follower_id: user.id, following_id: profile.user_id,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["is-following"] });
      qc.invalidateQueries({ queryKey: ["follow-counts"] });
    },
    onError: (e: any) => toast({ title: "Action failed", description: e.message, variant: "destructive" }),
  });

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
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
    if (upErr) { toast({ title: "Error", description: upErr.message, variant: "destructive" }); return; }
    // Store as `bucket/path` so UserAvatar/StorageImage generates a signed URL
    // (bucket is private — public URLs return 401).
    await supabase.from("profiles").update({ avatar_url: `avatars/${path}` }).eq("user_id", user.id);
    await refreshProfile();
    qc.invalidateQueries({ queryKey: ["profile", username] });
    toast({ title: "Avatar updated!" });
  };

  const isOwnProfile = user?.id === profile?.user_id;

  if (isLoading) {
    return <Layout><div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></Layout>;
  }

  if (!profile) {
    return <Layout><div className="container mx-auto px-4 py-20 text-center"><h1 className="text-2xl font-heading font-bold">User not found</h1></div></Layout>;
  }

  const p: any = profile;
  const socials: Array<{ key: string; label: string; icon: any; value?: string; href?: (v: string) => string }> = [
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
  ].filter(Boolean) as { icon: any; label: string; href: string }[];

  return (
    <Layout>
      <section className="pb-12 bg-background">
        {/* Cover banner */}
        <div className="w-full h-40 sm:h-56 bg-gradient-to-r from-primary/20 via-primary/10 to-secondary relative">
          {p.cover_url && (
            <StorageImage
              src={p.cover_url}
              bucketHint="avatars"
              className="w-full h-full object-cover"
              wrapperClassName="absolute inset-0 w-full h-full"
            />
          )}
        </div>

        <div className="container mx-auto px-4 max-w-3xl -mt-14">
          {/* Profile Header */}
          <div className="glass-card p-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="relative flex-shrink-0 -mt-16">
                <div className="border-4 border-background shadow-lg rounded-full">
                  <UserAvatar src={profile.avatar_url} alt={profile.display_name} size="xl" />
                </div>
                {isOwnProfile && (
                  <>
                    <input ref={fileRef} type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
                    <button
                      onClick={() => fileRef.current?.click()}
                      className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
                      title="Change photo"
                    >
                      <ImagePlus className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex-1 w-full">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-2xl font-heading font-bold">{profile.display_name}</h1>
                      <UserBadge role={profile.role} size="md" />
                      {profile.role === "arbitrator" && (
                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">Creator</span>
                      )}
                      <TrustBadge userId={profile.user_id} />
                    </div>
                    <p className="text-muted-foreground text-sm">@{profile.username}</p>
                  </div>
                  {isOwnProfile && (
                    <Link to="/profile/edit">
                      <Button variant="outline" size="sm"><Pencil className="h-3.5 w-3.5 mr-1.5" /> Edit profile</Button>
                    </Link>
                  )}
                </div>

                {(p.professional_title || p.organization || p.location) && (
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {p.professional_title && (
                      <span className="inline-flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" />{p.professional_title}</span>
                    )}
                    {p.organization && (
                      <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{p.organization}</span>
                    )}
                    {p.location && (
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{p.location}</span>
                    )}
                  </div>
                )}

                {profile.bio && <p className="mt-3 text-sm">{profile.bio}</p>}

                {(socials.some((s) => s.value) || contacts.length > 0) && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {socials.filter((s) => !!s.value).map((s) => {
                      const Icon = s.icon;
                      return (
                        <a
                          key={s.key}
                          href={s.href!(s.value!)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-border hover:bg-secondary transition-colors"
                          title={s.label}
                        >
                          <Icon className="h-3.5 w-3.5" /> {s.label}
                        </a>
                      );
                    })}
                    {contacts.map((c, i) => {
                      const Icon = c.icon;
                      return (
                        <a
                          key={i}
                          href={c.href}
                          target={c.href.startsWith("http") ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border border-border hover:bg-secondary transition-colors"
                        >
                          <Icon className="h-3.5 w-3.5" /> {c.label}
                        </a>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center gap-6 mt-4 text-sm">
                  <div><span className="font-bold text-foreground">{followCounts?.followers ?? 0}</span> <span className="text-muted-foreground">Followers</span></div>
                  <div><span className="font-bold text-foreground">{followCounts?.following ?? 0}</span> <span className="text-muted-foreground">Following</span></div>
                  <div><span className="font-bold text-foreground">{articles?.length ?? 0}</span> <span className="text-muted-foreground">Articles</span></div>
                </div>

                {!isOwnProfile && user && (
                  <div className="mt-4 flex gap-2">
                    <Button
                      onClick={() => toggleFollow.mutate()}
                      variant={isFollowing ? "outline" : "default"}
                      size="sm"
                    >
                      {isFollowing ? "Unfollow" : "Follow"}
                    </Button>
                    <Link to={`/messages/${profile.username}`}>
                      <Button variant="outline" size="sm">Message</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabs: Posts / Articles */}
          <Tabs defaultValue="posts" className="mt-10">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="posts">Posts</TabsTrigger>
              <TabsTrigger value="articles">Articles</TabsTrigger>
            </TabsList>

            <TabsContent value="posts" className="mt-6">
              <PostList authorId={profile.user_id} typeFilter="post" emptyMessage="No posts yet." />
            </TabsContent>

            <TabsContent value="articles" className="mt-6 space-y-4">
              <PostList authorId={profile.user_id} typeFilter="article" emptyMessage="No article posts yet." />
              {articles && articles.length > 0 && (
                <>
                  <h3 className="text-sm font-medium text-muted-foreground pt-4">Long-form articles</h3>
                  {articles.map((a) => (
                    <Link key={a.id} to={`/articles/${a.slug}`} className="glass-card p-5 hover-lift block group">
                      <div className="flex gap-4">
                        {a.image && (
                          <StorageImage
                            src={a.image}
                            bucketHint="article-images"
                            className="w-full h-full object-cover"
                            wrapperClassName="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 aspect-square"
                          />
                        )}
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-1">
                            {a.category}
                          </span>
                          <h3 className="font-heading font-semibold group-hover:text-primary transition-colors line-clamp-1">
                            {a.title}
                          </h3>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(a.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
                            </span>
                            <span>👁 {a.views_count} views</span>
                            <span>❤️ {a.likes_count} likes</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  );
};

export default Profile;
