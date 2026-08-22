import { jsx as _jsx } from "https://esm.sh/react@18.3.1/jsx-runtime?target=es2020";
import { createContext, useContext, useEffect, useState } from "https://esm.sh/react@18.3.1?target=es2020";
import { supabase } from "../integrations/supabase/client.js";
const AuthContext = createContext({
    user: null,
    session: null,
    profile: null,
    roles: [],
    isArbitrator: false,
    isAdmin: false,
    loading: true,
    signOut: async () => { },
    refreshProfile: async () => { },
});
export const useAuth = () => useContext(AuthContext);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [session, setSession] = useState(null);
    const [profile, setProfile] = useState(null);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    // Profile is non-sensitive metadata. Private fields (full_name, phone) come from a SECURITY DEFINER RPC.
    const fetchProfile = async (userId) => {
        const { data } = await supabase
            .from("profiles")
            .select("id, user_id, username, display_name, avatar_url, cover_url, role, bio, professional_title, organization, location, website, portfolio, linkedin, twitter, facebook, instagram, github, phone_verified, created_at, updated_at")
            .eq("user_id", userId)
            .maybeSingle();
        const { data: priv } = await supabase.rpc("get_my_profile_private");
        const privArr = (priv ?? []);
        const privRow = privArr.length > 0 ? privArr[0] : undefined;
        setProfile(data
            ? { ...data, phone: privRow?.phone ?? null, full_name: privRow?.full_name ?? null }
            : null);
    };
    // Roles come from the SECURE user_roles table (separate from profile to prevent self-elevation).
    const fetchRoles = async (userId) => {
        const { data } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", userId);
        const rs = (data ?? []).map((r) => r.role);
        setRoles(rs);
    };
    const refreshProfile = async () => {
        if (user) {
            await Promise.all([fetchProfile(user.id), fetchRoles(user.id)]);
        }
    };
    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession);
            setUser(newSession?.user ?? null);
            if (newSession?.user) {
                // Defer to avoid Supabase auth deadlock
                setTimeout(() => {
                    fetchProfile(newSession.user.id);
                    fetchRoles(newSession.user.id);
                }, 0);
            }
            else {
                setProfile(null);
                setRoles([]);
            }
            setLoading(false);
        });
        supabase.auth.getSession().then(({ data: { session: existing } }) => {
            setSession(existing);
            setUser(existing?.user ?? null);
            if (existing?.user) {
                fetchProfile(existing.user.id);
                fetchRoles(existing.user.id);
            }
            setLoading(false);
        });
        return () => subscription.unsubscribe();
    }, []);
    const signOut = async () => {
        await supabase.auth.signOut();
        setProfile(null);
        setRoles([]);
    };
    const isArbitrator = roles.includes("arbitrator") || roles.includes("admin");
    const isAdmin = roles.includes("admin");
    return (_jsx(AuthContext.Provider, { value: { user, session, profile, roles, isArbitrator, isAdmin, loading, signOut, refreshProfile }, children: children }));
};
