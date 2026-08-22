import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus, Loader2, X, Pencil, FileText } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCreatePost, type PostType } from "@/hooks/usePosts";
import { useToast } from "@/hooks/use-toast";
import { safeErrorMessage } from "@/lib/security";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

/**
 * Create-post modal. Two types are supported: a short "post" and a longer
 * "article". Both are available to every authenticated user — no role gates.
 */
const PostComposer = ({ open, onOpenChange }: Props) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const createPost = useCreatePost();

  const [type, setType] = useState<PostType>("post");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);

  const max = type === "article" ? 40000 : 10000;
  const remaining = max - content.length;
  const MAX_IMAGES = 10;

  const reset = () => {
    setContent("");
    setFiles([]);
    setType("post");
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const next = [...files];
    for (const f of Array.from(incoming)) {
      if (next.length >= MAX_IMAGES) break;
      next.push(f);
    }
    setFiles(next);
  };

  const removeFile = (i: number) => setFiles(files.filter((_, idx) => idx !== i));

  const submit = async () => {
    if (!user) return;
    try {
      await createPost.mutateAsync({
        authorId: user.id,
        content,
        type,
        files,
      });
      toast({ title: "Posted!" });
      reset();
      onOpenChange(false);
    } catch (e) {
      toast({ title: "Could not post", description: safeErrorMessage(e), variant: "destructive" });
    }
  };

  const TypeButton = ({
    value,
    label,
    icon: Icon,
  }: {
    value: PostType;
    label: string;
    icon: typeof Pencil;
  }) => (
    <button
      type="button"
      onClick={() => setType(value)}
      className={cn(
        "flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm border transition-colors",
        type === value
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-background text-foreground hover:bg-secondary border-border",
      )}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create a post</DialogTitle>
          <DialogDescription>Share a short update or write an article.</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2">
          <TypeButton value="post" label="Post" icon={Pencil} />
          <TypeButton value="article" label="Article" icon={FileText} />
        </div>

        {type === "article" && (
          <div className="text-xs text-muted-foreground bg-secondary/60 rounded-md p-3">
            For long-form articles with rich formatting, use the{" "}
            <button
              type="button"
              className="text-primary font-medium hover:underline"
              onClick={() => {
                onOpenChange(false);
                navigate("/compose");
              }}
            >
              full article editor →
            </button>
          </div>
        )}

        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={type === "article" ? "Write a short article..." : "What's happening?"}
          rows={5}
          maxLength={max}
        />
        <div className="flex justify-between items-center text-xs">
          <span className={cn("text-muted-foreground", remaining < 100 && "text-destructive")}>
            {remaining} characters left
          </span>
        </div>

        {files.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {files.map((f, i) => (
              <div key={i} className="relative aspect-square rounded-md overflow-hidden bg-muted">
                <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-background/80 backdrop-blur flex items-center justify-center"
                  aria-label="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <label
            className={cn(
              "inline-flex items-center gap-1.5 text-sm cursor-pointer text-primary hover:opacity-80",
              files.length >= MAX_IMAGES && "opacity-40 cursor-not-allowed",
            )}
          >
            <ImagePlus className="h-4 w-4" />
            <span>
              {files.length === 0
                ? "Add images (up to 10)"
                : `${files.length}/${MAX_IMAGES} images`}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              disabled={files.length >= MAX_IMAGES}
              onChange={(e) => {
                addFiles(e.target.files);
                e.currentTarget.value = "";
              }}
            />
          </label>
          <Button onClick={submit} disabled={createPost.isPending || !content.trim()}>
            {createPost.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PostComposer;
