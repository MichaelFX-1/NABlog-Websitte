import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { usePostEngagement, usePostsFeed, type Post } from "@/hooks/usePosts";
import PostCard from "@/components/PostCard";
import { Loader2 } from "lucide-react";

interface Props {
  authorId?: string;
  typeFilter?: Post["type"];
  emptyMessage?: string;
}

const PostList = ({ authorId, typeFilter, emptyMessage = "No posts yet." }: Props) => {
  const { user } = useAuth();
  const { data: posts = [], isLoading } = usePostsFeed({ authorId });

  const filtered = useMemo(
    () => (typeFilter ? posts.filter((p) => p.type === typeFilter) : posts),
    [posts, typeFilter],
  );

  const authorIds = useMemo(() => Array.from(new Set(filtered.map((p) => p.author_id))), [filtered]);
  const postIds = useMemo(() => filtered.map((p) => p.id), [filtered]);

  const { data: profiles = [] } = useQuery({
    queryKey: ["post-authors", authorIds],
    queryFn: async () => {
      if (authorIds.length === 0) return [];
      const { data } = await supabase
        .from("profiles")
        .select("user_id, username, display_name, avatar_url, role")
        .in("user_id", authorIds);
      return data ?? [];
    },
    enabled: authorIds.length > 0,
  });

  const { data: engagement } = usePostEngagement(postIds, user?.id);

  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (filtered.length === 0) {
    return <p className="text-sm text-muted-foreground py-6 text-center">{emptyMessage}</p>;
  }

  return (
    <div className="space-y-4">
      {filtered.map((p) => {
        const author = profiles.find((pr) => pr.user_id === p.author_id) as
          | { user_id: string; username: string; display_name: string; avatar_url: string | null; role: "admin" | "arbitrator" | "user" }
          | undefined;
        return (
          <PostCard
            key={p.id}
            post={p}
            author={author}
            likes={engagement?.likes[p.id] ?? 0}
            reposts={engagement?.reposts[p.id] ?? 0}
            comments={engagement?.comments[p.id] ?? 0}
            liked={engagement?.myLikes.has(p.id) ?? false}
            reposted={engagement?.myReposts.has(p.id) ?? false}
          />
        );
      })}
    </div>
  );
};

export default PostList;
