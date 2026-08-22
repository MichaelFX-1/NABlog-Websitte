import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

type AppRole = "admin" | "arbitrator" | "user";

interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  // role is kept for back-compat but is NOT the source of truth
  role: AppRole;
  phone: string | null;
  phone_verified: boolean;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthCtx {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  roles: AppRole[];
  isArbitrator: boolean;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  session: null,
  profile: null,
  roles: [],
  isArbitrator: false,
  isAdmin: false,
  loading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile is non-sensitive metadata. Private fields (full_name, phone) come from a SECURITY DEFINER RPC.
  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("id, user_id, username, display_name, avatar_url, cover_url, role, bio, professional_title, organization, location, website, portfolio, linkedin, twitter, facebook, instagram, github, phone_verified, created_at, updated_at")
      .eq("user_id", userId)
      .maybeSingle();
    const { data: priv } = await supabase.rpc("get_my_profile_private" as never);
    const privArr = (priv ?? []) as unknown as Array<{ phone?: string | null; full_name?: string | null }>;
    const privRow = privArr.length > 0 ? privArr[0] : undefined;
    setProfile(
      data
        ? ({ ...(data as unknown as Profile), phone: privRow?.phone ?? null, full_name: privRow?.full_name ?? null } as Profile)
        : null,
    );
  };

  // Roles come from the SECURE user_roles table (separate from profile to prevent self-elevation).
  const fetchRoles = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles" as never)
      .select("role")
      .eq("user_id", userId);
    const rs = ((data as { role: AppRole }[] | null) ?? []).map((r) => r.role);
    setRoles(rs);
  };

  const refreshProfile = async () => {
    if (user) {
      await Promise.all([fetchProfile(user.id), fetchRoles(user.id)]);
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        setUser(newSession?.user ?? null);
        if (newSession?.user) {
          // Defer to avoid Supabase auth deadlock
          setTimeout(() => {
            fetchProfile(newSession.user.id);
            fetchRoles(newSession.user.id);
          }, 0);
        } else {
          setProfile(null);
          setRoles([]);
        }
        setLoading(false);
      }
    );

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

  return (
    <AuthContext.Provider
      value={{ user, session, profile, roles, isArbitrator, isAdmin, loading, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};
