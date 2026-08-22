import { useMemo, useState } from "react";
import { useAddPostComment, usePostComments, type PostComment } from "@/hooks/usePosts";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { safeErrorMessage } from "@/lib/security";
import { cn } from "@/lib/utils";

interface Props {
  postId: string;
}

interface ThreadNode extends PostComment {
  children: ThreadNode[];
}

const buildTree = (rows: PostComment[]): ThreadNode[] => {
  const map = new Map<string, ThreadNode>();
  rows.forEach((r) => map.set(r.id, { ...r, children: [] }));
  const roots: ThreadNode[] = [];
  map.forEach((node) => {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
};

const Reply = ({
  node,
  onReply,
  depth,
}: {
  node: ThreadNode;
  onReply: (id: string) => void;
  depth: number;
}) => (
  <div className={cn("py-2", depth > 0 && "pl-3 border-l border-border ml-1")}>
    <p className="text-xs text-muted-foreground">{new Date(node.created_at).toLocaleString()}</p>
    <p className="text-sm whitespace-pre-wrap">{node.content}</p>
    <button onClick={() => onReply(node.id)} className="text-xs text-primary hover:underline mt-1">
      Reply
    </button>
    {node.children.map((c) => (
      <Reply key={c.id} node={c} onReply={onReply} depth={depth + 1} />
    ))}
  </div>
);

const PostCommentSection = ({ postId }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: comments = [], isLoading } = usePostComments(postId);
  const addComment = useAddPostComment();
  const [content, setContent] = useState("");
  const [parentId, setParentId] = useState<string | null>(null);

  const tree = useMemo(() => buildTree(comments), [comments]);

  const submit = async () => {
    if (!user) {
      toast({ title: "Sign in to comment", variant: "destructive" });
      return;
    }
    try {
      await addComment.mutateAsync({ postId, userId: user.id, content, parentId });
      setContent("");
      setParentId(null);
    } catch (e) {
      toast({ title: "Could not comment", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <MessageSquare className="h-4 w-4" /> Comments
      </div>

      {user ? (
        <div className="space-y-2">
          {parentId && (
            <p className="text-xs text-muted-foreground">
              Replying to a comment.{" "}
              <button onClick={() => setParentId(null)} className="text-primary hover:underline">
                Cancel
              </button>
            </p>
          )}
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Add a comment..."
            rows={2}
            maxLength={2000}
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={submit} disabled={addComment.isPending || !content.trim()}>
              {addComment.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Comment"}
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Sign in to add a comment.</p>
      )}

      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
      ) : tree.length === 0 ? (
        <p className="text-xs text-muted-foreground">No comments yet.</p>
      ) : (
        <div className="divide-y divide-border">
          {tree.map((n) => (
            <Reply key={n.id} node={n} onReply={(id) => setParentId(id)} depth={0} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PostCommentSection;
