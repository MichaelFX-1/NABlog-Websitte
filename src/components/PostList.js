import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { useMemo } from "https://esm.sh/react@18.3.1?target=es2020";
import { useQuery } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
import { useAuth } from "../contexts/AuthContext.js";
import { usePostEngagement, usePostsFeed } from "../hooks/usePosts.js";
import PostCard from "./PostCard.js";
import { Loader2 } from "https://esm.sh/lucide-react@0.462.0?target=es2020&deps=react@18.3.1";
const PostList = ({ authorId, typeFilter, emptyMessage = "No posts yet." }) => {
    const { user } = useAuth();
    const { data: posts = [], isLoading } = usePostsFeed({ authorId });
    const filtered = useMemo(() => (typeFilter ? posts.filter((p) => p.type === typeFilter) : posts), [posts, typeFilter]);
    const authorIds = useMemo(() => Array.from(new Set(filtered.map((p) => p.author_id))), [filtered]);
    const postIds = useMemo(() => filtered.map((p) => p.id), [filtered]);
    const { data: profiles = [] } = useQuery({
        queryKey: ["post-authors", authorIds],
        queryFn: async () => {
            if (authorIds.length === 0)
                return [];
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
        return (_jsx("div", { className: "flex justify-center py-10", children: _jsx(Loader2, { className: "h-6 w-6 animate-spin text-primary" }) }));
    }
    if (filtered.length === 0) {
        return _jsx("p", { className: "text-sm text-muted-foreground py-6 text-center", children: emptyMessage });
    }
    return (_jsx("div", { className: "space-y-4", children: filtered.map((p) => {
            const author = profiles.find((pr) => pr.user_id === p.author_id);
            return (_jsx(PostCard, { post: p, author: author, likes: engagement?.likes[p.id] ?? 0, reposts: engagement?.reposts[p.id] ?? 0, comments: engagement?.comments[p.id] ?? 0, liked: engagement?.myLikes.has(p.id) ?? false, reposted: engagement?.myReposts.has(p.id) ?? false }, p.id));
        }) }));
};
export default PostList;
