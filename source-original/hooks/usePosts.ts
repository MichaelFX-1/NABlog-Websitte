import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type PostType = "post" | "article";

export interface Post {
  id: string;
  author_id: string;
  content: string;
  type: PostType;
  media_url: string | null;
  media_urls: string[] | null;
  gif_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  parent_id: string | null;
  content: string;
  created_at: string;
}

export const postImagePublicUrl = (path: string) =>
  supabase.storage.from("post-images").getPublicUrl(path).data.publicUrl;

export function usePostsFeed(opts?: { authorId?: string; limit?: number }) {
  return useQuery({
    queryKey: ["posts-feed", opts?.authorId ?? "all", opts?.limit ?? 50],
    queryFn: async (): Promise<Post[]> => {
      let q = supabase
        .from("posts" as never)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(opts?.limit ?? 50);
      if (opts?.authorId) q = q.eq("author_id", opts.authorId);
      const { data, error } = await q;
      if (error) throw error;
      return (data as unknown as Post[]) ?? [];
    },
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      authorId: string;
      content: string;
      type: PostType;
      file?: File | null;
      files?: File[] | null;
      gifUrl?: string | null;
    }) => {
      const { authorId, content, type, gifUrl } = input;
      if (!content.trim()) throw new Error("Post cannot be empty.");
      const max = type === "article" ? 40000 : 10000;
      if (content.length > max) throw new Error(`Post is too long (max ${max.toLocaleString()} chars for ${type}).`);

      const all: File[] = [
        ...(input.files ?? []),
        ...(input.file ? [input.file] : []),
      ].slice(0, 10);

      const media_urls: string[] = [];
      for (const file of all) {
        if (!file.type.startsWith("image/")) throw new Error("Only image uploads are allowed.");
        if (file.size > 8 * 1024 * 1024) throw new Error("Each image must be 8 MB or smaller.");
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
        const path = `${authorId}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("post-images")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) throw upErr;
        media_urls.push(postImagePublicUrl(path));
      }

      const { data, error } = await supabase
        .from("posts" as never)
        .insert({
          author_id: authorId,
          content: content.trim(),
          type,
          media_url: media_urls[0] ?? null,
          media_urls,
          gif_url: gifUrl ?? null,
        } as never)
        .select()
        .single();
      if (error) throw error;
      const created = data as unknown as Post;
      supabase.functions.invoke("moderate-content", {
        body: { content_type: "post", content_id: created.id, text: created.content },
      }).catch(() => {});
      return created;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts-feed"] });
    },
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("posts" as never).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts-feed"] }),
  });
}

// ---- comments ----
export function usePostComments(postId?: string) {
  return useQuery({
    queryKey: ["post-comments", postId],
    queryFn: async (): Promise<PostComment[]> => {
      const { data, error } = await supabase
        .from("post_comments" as never)
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data as unknown as PostComment[]) ?? [];
    },
    enabled: !!postId,
  });
}

export function useAddPostComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { postId: string; userId: string; content: string; parentId?: string | null }) => {
      if (!input.content.trim()) throw new Error("Comment cannot be empty.");
      const { error } = await supabase.from("post_comments" as never).insert({
        post_id: input.postId,
        user_id: input.userId,
        content: input.content.trim(),
        parent_id: input.parentId ?? null,
      } as never);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => qc.invalidateQueries({ queryKey: ["post-comments", vars.postId] }),
  });
}

// ---- likes & reposts ----
export function usePostEngagement(postIds: string[], userId?: string) {
  return useQuery({
    queryKey: ["post-engagement", postIds.sort().join(","), userId ?? "anon"],
    queryFn: async () => {
      if (postIds.length === 0)
        return { likes: {}, reposts: {}, comments: {}, myLikes: new Set<string>(), myReposts: new Set<string>() };
      const [likesQ, repostsQ, commentsQ, myLikesQ, myRepostsQ] = await Promise.all([
        supabase.from("post_likes" as never).select("post_id").in("post_id", postIds),
        supabase.from("post_reposts" as never).select("post_id").in("post_id", postIds),
        supabase.from("post_comments" as never).select("post_id").in("post_id", postIds),
        userId
          ? supabase.from("post_likes" as never).select("post_id").eq("user_id", userId).in("post_id", postIds)
          : Promise.resolve({ data: [] as { post_id: string }[] }),
        userId
          ? supabase.from("post_reposts" as never).select("post_id").eq("user_id", userId).in("post_id", postIds)
          : Promise.resolve({ data: [] as { post_id: string }[] }),
      ]);
      const tally = (rows: { post_id: string }[] | null | undefined) => {
        const m: Record<string, number> = {};
        (rows ?? []).forEach((r) => (m[r.post_id] = (m[r.post_id] ?? 0) + 1));
        return m;
      };
      return {
        likes: tally(likesQ.data as never),
        reposts: tally(repostsQ.data as never),
        comments: tally(commentsQ.data as never),
        myLikes: new Set(((myLikesQ.data as never as { post_id: string }[]) ?? []).map((r) => r.post_id)),
        myReposts: new Set(((myRepostsQ.data as never as { post_id: string }[]) ?? []).map((r) => r.post_id)),
      };
    },
  });
}

export function useTogglePostLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { postId: string; userId: string; liked: boolean }) => {
      if (input.liked) {
        const { error } = await supabase
          .from("post_likes" as never)
          .delete()
          .eq("post_id", input.postId)
          .eq("user_id", input.userId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("post_likes" as never)
          .insert({ post_id: input.postId, user_id: input.userId } as never);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-engagement"] }),
  });
}

export function useTogglePostRepost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { postId: string; userId: string; reposted: boolean }) => {
      if (input.reposted) {
        const { error } = await supabase
          .from("post_reposts" as never)
          .delete()
          .eq("post_id", input.postId)
          .eq("user_id", input.userId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("post_reposts" as never)
          .insert({ post_id: input.postId, user_id: input.userId } as never);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["post-engagement"] }),
  });
}
