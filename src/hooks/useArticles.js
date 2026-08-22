import { useQuery } from "https://esm.sh/@tanstack/react-query@5.83.0?target=es2020&deps=react@18.3.1";
import { supabase } from "../integrations/supabase/client.js";
export function useArticles(category) {
    return useQuery({
        queryKey: ["articles", category],
        queryFn: async () => {
            let q = supabase
                .from("articles")
                .select("*")
                .eq("published", true)
                .order("created_at", { ascending: false });
            if (category)
                q = q.eq("category", category);
            const { data, error } = await q;
            if (error)
                throw error;
            return data;
        },
    });
}
export function useArticle(slug) {
    return useQuery({
        queryKey: ["article", slug],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("articles")
                .select("*")
                .eq("slug", slug)
                .single();
            if (error)
                throw error;
            return data;
        },
        enabled: !!slug,
    });
}
export function useSearchArticles(query) {
    return useQuery({
        queryKey: ["search", query],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("articles")
                .select("*")
                .eq("published", true)
                .or(`title.ilike.%${query}%,excerpt.ilike.%${query}%,content.ilike.%${query}%,category.ilike.%${query}%`)
                .order("created_at", { ascending: false });
            if (error)
                throw error;
            return data;
        },
        enabled: query.length >= 2,
    });
}
