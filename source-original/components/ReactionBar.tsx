import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const REACTION_TYPES = [
  { type: "like", emoji: "👍", label: "Like" },
  { type: "love", emoji: "❤️", label: "Love" },
  { type: "laugh", emoji: "😂", label: "Laugh" },
  { type: "wow", emoji: "😮", label: "Wow" },
  { type: "angry", emoji: "😡", label: "Angry" },
];

interface ReactionBarProps {
  articleId?: string;
  commentId?: string;
}

const ReactionBar = ({ articleId, commentId }: ReactionBarProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [showPicker, setShowPicker] = useState(false);

  const queryKey = ["reactions", articleId || "", commentId || ""];

  const { data: reactions } = useQuery({
    queryKey,
    queryFn: async () => {
      let q = supabase.from("reactions").select("*");
      if (articleId) q = q.eq("article_id", articleId);
      if (commentId) q = q.eq("comment_id", commentId);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

  const toggleReaction = useMutation({
    mutationFn: async (reactionType: string) => {
      if (!user) {
        toast({ title: "Please sign in", description: "You need to be logged in to react.", variant: "destructive" });
        return;
      }
      const existing = reactions?.find(
        (r) => r.user_id === user.id && r.reaction_type === reactionType
      );
      if (existing) {
        await supabase.from("reactions").delete().eq("id", existing.id);
      } else {
        // Remove any other reaction by this user on this target
        const otherReaction = reactions?.find((r) => r.user_id === user.id);
        if (otherReaction) {
          await supabase.from("reactions").delete().eq("id", otherReaction.id);
        }
        await supabase.from("reactions").insert({
          article_id: articleId || null,
          comment_id: commentId || null,
          user_id: user.id,
          session_id: user.id,
          reaction_type: reactionType,
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey }),
  });

  // Group reactions by type
  const grouped = REACTION_TYPES.map((rt) => ({
    ...rt,
    count: reactions?.filter((r) => r.reaction_type === rt.type).length || 0,
    userReacted: reactions?.some((r) => r.user_id === user?.id && r.reaction_type === rt.type) || false,
  })).filter((rt) => rt.count > 0 || showPicker);

  const hasAny = reactions && reactions.length > 0;

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {/* Show existing reactions */}
      {REACTION_TYPES.map((rt) => {
        const count = reactions?.filter((r) => r.reaction_type === rt.type).length || 0;
        const userReacted = reactions?.some((r) => r.user_id === user?.id && r.reaction_type === rt.type);
        if (count === 0 && !showPicker) return null;
        return (
          <button
            key={rt.type}
            onClick={() => toggleReaction.mutate(rt.type)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
              userReacted
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-secondary hover:bg-secondary/80 border border-transparent"
            }`}
          >
            <span>{rt.emoji}</span>
            {count > 0 && <span>{count}</span>}
          </button>
        );
      })}
      
      {/* Add reaction button */}
      <button
        onClick={() => setShowPicker(!showPicker)}
        className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-secondary hover:bg-secondary/80 text-muted-foreground text-xs transition-colors"
        title="Add reaction"
      >
        {showPicker ? "✕" : "+"}
      </button>
    </div>
  );
};

export default ReactionBar;
