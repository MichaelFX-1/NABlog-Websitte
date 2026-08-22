import { useMutation, useQuery, useQueryClient } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
export const postImagePublicUrl = (path) => supabase.storage.from("post-images").getPublicUrl(path).data.publicUrl;
export function usePostsFeed(opts) {
    return useQuery({
        queryKey: ["posts-feed", opts?.authorId ?? "all", opts?.limit ?? 50],
        queryFn: async () => {
            let q = supabase
                .from("posts")
                .select("*")
                .order("created_at", { ascending: false })
                .limit(opts?.limit ?? 50);
            if (opts?.authorId)
                q = q.eq("author_id", opts.authorId);
            const { data, error } = await q;
            if (error)
                throw error;
            return data ?? [];
        },
    });
}
export function useCreatePost() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            const { authorId, content, type, gifUrl } = input;
            if (!content.trim())
                throw new Error("Post cannot be empty.");
            const max = type === "article" ? 40000 : 10000;
            if (content.length > max)
                throw new Error(`Post is too long (max ${max.toLocaleString()} chars for ${type}).`);
            const all = [
                ...(input.files ?? []),
                ...(input.file ? [input.file] : []),
            ].slice(0, 10);
            const media_urls = [];
            for (const file of all) {
                if (!file.type.startsWith("image/"))
                    throw new Error("Only image uploads are allowed.");
                if (file.size > 8 * 1024 * 1024)
                    throw new Error("Each image must be 8 MB or smaller.");
                const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
                const path = `${authorId}/${crypto.randomUUID()}.${ext}`;
                const { error: upErr } = await supabase.storage
                    .from("post-images")
                    .upload(path, file, { contentType: file.type, upsert: false });
                if (upErr)
                    throw upErr;
                media_urls.push(postImagePublicUrl(path));
            }
            const { data, error } = await supabase
                .from("posts")
                .insert({
                author_id: authorId,
                content: content.trim(),
                type,
                media_url: media_urls[0] ?? null,
                media_urls,
                gif_url: gifUrl ?? null,
            })
                .select()
                .single();
            if (error)
                throw error;
            const created = data;
            supabase.functions.invoke("moderate-content", {
                body: { content_type: "post", content_id: created.id, text: created.content },
            }).catch(() => { });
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
        mutationFn: async (id) => {
            const { error } = await supabase.from("posts").delete().eq("id", id);
            if (error)
                throw error;
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["posts-feed"] }),
    });
}
// ---- comments ----
export function usePostComments(postId) {
    return useQuery({
        queryKey: ["post-comments", postId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("post_comments")
                .select("*")
                .eq("post_id", postId)
                .order("created_at", { ascending: true });
            if (error)
                throw error;
            return data ?? [];
        },
        enabled: !!postId,
    });
}
export function useAddPostComment() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            if (!input.content.trim())
                throw new Error("Comment cannot be empty.");
            const { error } = await supabase.from("post_comments").insert({
                post_id: input.postId,
                user_id: input.userId,
                content: input.content.trim(),
                parent_id: input.parentId ?? null,
            });
            if (error)
                throw error;
        },
        onSuccess: (_d, vars) => qc.invalidateQueries({ queryKey: ["post-comments", vars.postId] }),
    });
}
// ---- likes & reposts ----
export function usePostEngagement(postIds, userId) {
    return useQuery({
        queryKey: ["post-engagement", postIds.sort().join(","), userId ?? "anon"],
        queryFn: async () => {
            if (postIds.length === 0)
                return { likes: {}, reposts: {}, comments: {}, myLikes: new Set(), myReposts: new Set() };
            const [likesQ, repostsQ, commentsQ, myLikesQ, myRepostsQ] = await Promise.all([
                supabase.from("post_likes").select("post_id").in("post_id", postIds),
                supabase.from("post_reposts").select("post_id").in("post_id", postIds),
                supabase.from("post_comments").select("post_id").in("post_id", postIds),
                userId
                    ? supabase.from("post_likes").select("post_id").eq("user_id", userId).in("post_id", postIds)
                    : Promise.resolve({ data: [] }),
                userId
                    ? supabase.from("post_reposts").select("post_id").eq("user_id", userId).in("post_id", postIds)
                    : Promise.resolve({ data: [] }),
            ]);
            const tally = (rows) => {
                const m = {};
                (rows ?? []).forEach((r) => (m[r.post_id] = (m[r.post_id] ?? 0) + 1));
                return m;
            };
            return {
                likes: tally(likesQ.data),
                reposts: tally(repostsQ.data),
                comments: tally(commentsQ.data),
                myLikes: new Set((myLikesQ.data ?? []).map((r) => r.post_id)),
                myReposts: new Set((myRepostsQ.data ?? []).map((r) => r.post_id)),
            };
        },
    });
}
export function useTogglePostLike() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            if (input.liked) {
                const { error } = await supabase
                    .from("post_likes")
                    .delete()
                    .eq("post_id", input.postId)
                    .eq("user_id", input.userId);
                if (error)
                    throw error;
            }
            else {
                const { error } = await supabase
                    .from("post_likes")
                    .insert({ post_id: input.postId, user_id: input.userId });
                if (error)
                    throw error;
            }
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["post-engagement"] }),
    });
}
export function useTogglePostRepost() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (input) => {
            if (input.reposted) {
                const { error } = await supabase
                    .from("post_reposts")
                    .delete()
                    .eq("post_id", input.postId)
                    .eq("user_id", input.userId);
                if (error)
                    throw error;
            }
            else {
                const { error } = await supabase
                    .from("post_reposts")
                    .insert({ post_id: input.postId, user_id: input.userId });
                if (error)
                    throw error;
            }
        },
        onSuccess: () => qc.invalidateQueries({ queryKey: ["post-engagement"] }),
    });
}
