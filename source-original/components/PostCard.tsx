import { Link } from "react-router-dom";
import { Heart, MessageSquare, Repeat2, Trash2, FileText, Pencil } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  type Post,
  useDeletePost,
  useTogglePostLike,
  useTogglePostRepost,
} from "@/hooks/usePosts";
import UserBadge from "@/components/UserBadge";
import UserAvatar from "@/components/UserAvatar";
import ImageGallery from "@/components/ImageGallery";
import TruncatedText from "@/components/TruncatedText";
import { useToast } from "@/hooks/use-toast";
import { safeErrorMessage } from "@/lib/security";
import { useState } from "react";
import PostCommentSection from "@/components/PostCommentSection";
import { cn } from "@/lib/utils";

const formatTimeAgo = (date: string) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d`;
  return new Date(date).toLocaleDateString();
};

interface AuthorProfile {
  user_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  role: "admin" | "arbitrator" | "user";
}

interface Props {
  post: Post;
  author?: AuthorProfile;
  likes: number;
  reposts: number;
  comments: number;
  liked: boolean;
  reposted: boolean;
}

const typeMeta: Record<Post["type"], { label: string; icon: typeof Pencil; cls: string }> = {
  post: { label: "Post", icon: Pencil, cls: "bg-secondary text-muted-foreground" },
  article: { label: "Article", icon: FileText, cls: "bg-primary/10 text-primary" },
};

const PostCard = ({ post, author, likes, reposts, comments, liked, reposted }: Props) => {
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const [showComments, setShowComments] = useState(false);

  const likeMut = useTogglePostLike();
  const repostMut = useTogglePostRepost();
  const deleteMut = useDeletePost();

  const tm = typeMeta[post.type];
  const TIcon = tm.icon;
  const canDelete = !!user && (user.id === post.author_id || isAdmin);

  const onLike = () => {
    if (!user) {
      toast({ title: "Sign in to like posts", variant: "destructive" });
      return;
    }
    likeMut.mutate(
      { postId: post.id, userId: user.id, liked },
      { onError: (e) => toast({ title: "Action failed", description: safeErrorMessage(e), variant: "destructive" }) },
    );
  };

  const onRepost = () => {
    if (!user) {
      toast({ title: "Sign in to repost", variant: "destructive" });
      return;
    }
    repostMut.mutate(
      { postId: post.id, userId: user.id, reposted },
      { onError: (e) => toast({ title: "Action failed", description: safeErrorMessage(e), variant: "destructive" }) },
    );
  };

  const onDelete = async () => {
    if (!confirm("Delete this post?")) return;
    try {
      await deleteMut.mutateAsync(post.id);
      toast({ title: "Post deleted" });
    } catch (e) {
      toast({ title: "Delete failed", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  const onShare = async () => {
    const url = `${window.location.origin}/profile/${author?.username ?? ""}#post-${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied" });
    } catch {
      toast({ title: "Could not copy link", variant: "destructive" });
    }
  };

  return (
    <article id={`post-${post.id}`} className="glass-card overflow-hidden">
      <div className="p-4 flex items-start gap-3">
        <Link to={author ? `/profile/${author.username}` : "#"} className="flex-shrink-0">
          <UserAvatar src={author?.avatar_url} alt={author?.display_name ?? ""} size="md" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link
              to={author ? `/profile/${author.username}` : "#"}
              className="font-medium text-sm hover:underline truncate"
            >
              {author?.display_name ?? "Unknown"}
            </Link>
            {author && <UserBadge role={author.role === "admin" ? "arbitrator" : (author.role as "arbitrator" | "user")} />}
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">{formatTimeAgo(post.created_at)}</span>
            <span
              className={cn(
                "ml-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium",
                tm.cls,
              )}
            >
              <TIcon className="h-3 w-3" /> {tm.label}
            </span>
          </div>
          {author && <p className="text-xs text-muted-foreground">@{author.username}</p>}

          <TruncatedText
            text={post.content}
            limit={post.type === "article" ? 240 : 280}
            className="mt-2 block text-sm"
          />

          {(() => {
            const imgs = (post.media_urls && post.media_urls.length > 0)
              ? post.media_urls
              : (post.media_url ? [post.media_url] : []);
            if (imgs.length === 0) return null;
            return (
              <div className="mt-3">
                <ImageGallery images={imgs} bucketHint="post-images" />
              </div>
            );
          })()}
        </div>
        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="px-4 pb-3 flex items-center gap-5 text-xs text-muted-foreground border-t border-border pt-3">
        <button
          type="button"
          onClick={onLike}
          className={cn("inline-flex items-center gap-1 hover:text-primary", liked && "text-primary font-medium")}
        >
          <Heart className={cn("h-3.5 w-3.5", liked && "fill-current")} /> {likes}
        </button>
        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="inline-flex items-center gap-1 hover:text-primary"
        >
          <MessageSquare className="h-3.5 w-3.5" /> {comments}
        </button>
        <button
          type="button"
          onClick={onRepost}
          className={cn("inline-flex items-center gap-1 hover:text-primary", reposted && "text-primary font-medium")}
        >
          <Repeat2 className="h-3.5 w-3.5" /> {reposts}
        </button>
        <button type="button" onClick={onShare} className="ml-auto text-xs hover:text-primary">
          Share
        </button>
      </div>

      {showComments && (
        <div className="border-t border-border px-4 py-3">
          <PostCommentSection postId={post.id} />
        </div>
      )}
    </article>
  );
};

export default PostCard;
