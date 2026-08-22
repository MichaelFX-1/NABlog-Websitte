export const lovable = {
    auth: {
        signInWithOAuth: async (_provider, _opts) => ({ error: new Error("OAuth is unavailable in offline SPCK preview. Configure Supabase/Lovable auth for production.") })
    }
};
