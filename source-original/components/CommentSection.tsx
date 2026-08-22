import { useState, useRef } from "react";
import { useComments, useAddComment } from "@/hooks/useComments";
import { useAuth } from "@/contexts/AuthContext";
import UserBadge from "@/components/UserBadge";
import UserAvatar from "@/components/UserAvatar";
import ReactionBar from "@/components/ReactionBar";
import { MessageSquare, Send, Loader2, User, ImagePlus, Reply } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { sanitizePlain, safeErrorMessage } from "@/lib/security";

interface CommentSectionProps {
  articleId: string;
}

const CommentSection = ({ articleId }: CommentSectionProps) => {
  const { data: comments, isLoading } = useComments(articleId);
  const addComment = useAddComment();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Fetch profiles for comment authors
  const authorIds = [...new Set(comments?.map((c) => c.user_id).filter(Boolean) || [])];
  const { data: profiles } = useQuery({
    queryKey: ["comment-profiles", authorIds],
    queryFn: async () => {
      if (authorIds.length === 0) return [];
      const { data } = await supabase.from("profiles").select("user_id, username, display_name, avatar_url, role, bio, professional_title, organization").in("user_id", authorIds as string[]);
      return data || [];
    },
    enabled: authorIds.length > 0,
  });

  const getProfile = (userId: string | null) => profiles?.find((p) => p.user_id === userId);

  const handleSubmit = async (e: React.FormEvent, parentId?: string | null) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Please sign in", description: "You need to be logged in to comment.", variant: "destructive" });
      return;
    }

    const text = parentId ? replyContent : content;
    if (!text.trim()) return;

    let imageUrl: string | undefined;
    if (imageFile) {
      if (!imageFile.type.startsWith("image/") || imageFile.size > 5 * 1024 * 1024) {
        toast({ title: "Invalid image", description: "Image must be < 5MB.", variant: "destructive" });
        return;
      }
      const ext = (imageFile.name.split(".").pop() || "jpg").replace(/[^a-zA-Z0-9]/g, "");
      const path = `${user.id}/${Date.now()}.${ext}`;
      await supabase.storage.from("comment-images").upload(path, imageFile, { contentType: imageFile.type });
      const { data } = supabase.storage.from("comment-images").getPublicUrl(path);
      imageUrl = data.publicUrl;
    }

    addComment.mutate(
      {
        article_id: articleId,
        author_name: profile?.display_name || "Anonymous",
        content: text,
        user_id: user.id,
        parent_id: parentId || undefined,
        image_url: imageUrl,
      },
      {
        onSuccess: () => {
          toast({ title: "Comment posted!" });
          setContent("");
          setReplyContent("");
          setReplyTo(null);
          setImageFile(null);
        },
        onError: (err) => toast({ title: "Error", description: safeErrorMessage(err, "Failed to post comment."), variant: "destructive" }),
      }
    );
  };

  // Build comment tree
  const rootComments = comments?.filter((c) => !c.parent_id) || [];
  const getReplies = (parentId: string) => comments?.filter((c) => c.parent_id === parentId) || [];

  const renderComment = (c: any, depth: number = 0) => {
    const authorProfile = getProfile(c.user_id);
    const replies = getReplies(c.id);

    return (
      <div key={c.id} className={`${depth > 0 ? "ml-8 border-l-2 border-border pl-4" : ""}`}>
        <div className="glass-card p-4 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <UserAvatar src={authorProfile?.avatar_url} alt="" size="sm" />
            <div className="flex items-center gap-1">
              <span className="font-medium text-sm">{sanitizePlain(c.author_name)}</span>
              {authorProfile && <UserBadge role={(authorProfile.role as "arbitrator" | "user") ?? "user"} />}
            </div>
            <span className="text-xs text-muted-foreground">
              {new Date(c.created_at).toLocaleDateString("en-NG", { month: "short", day: "numeric" })}
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{sanitizePlain(c.content)}</p>
          {c.image_url && c.image_url.startsWith("https://") && (
            <img src={c.image_url} alt="" className="mt-2 rounded-lg max-h-48 object-cover" />
          )}
          <div className="mt-2 flex items-center gap-3">
            <ReactionBar commentId={c.id} />
            {user && (
              <button
                onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Reply className="h-3.5 w-3.5" /> Reply
              </button>
            )}
          </div>

          {/* Reply form */}
          {replyTo === c.id && (
            <form onSubmit={(e) => handleSubmit(e, c.id)} className="mt-3 flex gap-2">
              <input
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 px-3 py-2 rounded-lg border border-input bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none"
              />
              <button type="submit" className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>

        {/* Render replies recursively */}
        {replies.map((r) => renderComment(r, depth + 1))}
      </div>
    );
  };

  return (
    <div className="mt-12">
      <h3 className="text-xl font-heading font-bold mb-6 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-primary" />
        Comments ({comments?.length ?? 0})
      </h3>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={(e) => handleSubmit(e)} className="glass-card p-6 mb-8 space-y-4">
          <h4 className="font-medium">Leave a Comment</h4>
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
          />
          <div className="flex items-center gap-3">
            <input ref={fileRef} type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ImagePlus className="h-4 w-4" /> {imageFile ? imageFile.name : "Add image"}
            </button>
            <button
              type="submit"
              disabled={addComment.isPending}
              className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {addComment.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Post Comment
            </button>
          </div>
        </form>
      ) : (
        <div className="glass-card p-6 mb-8 text-center">
          <p className="text-muted-foreground text-sm">
            <a href="/auth" className="text-primary font-medium hover:underline">Sign in</a> to leave a comment
          </p>
        </div>
      )}

      {isLoading && <p className="text-muted-foreground text-sm">Loading comments...</p>}
      <div className="space-y-3">
        {rootComments.map((c) => renderComment(c))}
      </div>
    </div>
  );
};

export default CommentSection;
