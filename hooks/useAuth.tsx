// hooks/useAuth.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

/**
 * Keep Profile shape matching your table (no DB changes).
 * id is auth uid (string), phone is optional.
 */
type Profile = {
  id: string;
  email?: string | null;
  name?: string | null;
  phone?: string | null;
};

type AuthContextType = {
  user: any | null;
  profile: Profile | null;
  isLoading: boolean;
  signup: (email: string, password: string, name?: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // fetch profile row by auth uid
const fetchProfile = async (uid: string | null) => {
    if (!uid) {
      setProfile(null);
      console.log("DEBUG: fetchProfile called with null UID."); // Log 1
      return;
    }
    
    console.log("DEBUG: Attempting to fetch profile for UID:", uid); // Log 2

    // Use maybeSingle() if you haven't already
    const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle(); 
    
    if (error) {
      console.log("DEBUG: fetchProfile error:", error.message ?? error); // Log 3 (Error if present)
      setProfile(null);
    } else {
      console.log("DEBUG: Profile data received:", data); // Log 4 (Crucial!)
      setProfile(data ? (data as Profile) : null);
    }
  };

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      setIsLoading(true);
      try {
        const { data } = await supabase.auth.getSession();
        const session = data?.session ?? null;
        const sessUser = session?.user ?? null;
        if (sessUser) {
          if (mounted) setUser(sessUser);
          await fetchProfile(sessUser.id);
        } else {
          if (mounted) {
            setUser(null);
            setProfile(null);
          }
        }
      } catch (err) {
        console.error("init auth error:", err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    init();

    // subscribe to auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const usr = session?.user ?? null;
      setUser(usr);
      await fetchProfile(usr?.id ?? null);
    });

    return () => {
      mounted = false;
      try {
        // v2 shape: listener?.subscription exists, older shape might have unsubscribe()
        if ((listener as any)?.subscription) {
          (listener as any).subscription.unsubscribe();
        } else if ((listener as any)?.unsubscribe) {
          (listener as any).unsubscribe();
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) {
        // ignore cleanup errors
      }
    };
  }, []); // intentionally empty

  // realtime subscription to profiles table for this user
  useEffect(() => {
    if (!user?.id) return;

    // Use plain any typing for the channel/payload to avoid complex TS generics
    const channel = supabase
      .channel(`public:profiles:id=eq.${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles", filter: `id=eq.${user.id}` },
        (payload: any) => {
          // payload structure may vary across versions; support common fields
          const newRow = payload?.record ?? payload?.new ?? payload?.payload?.new ?? null;
          const eventType = payload?.eventType ?? payload?.event ?? null;
          if (eventType === "UPDATE" || eventType === "INSERT" || newRow) {
            setProfile(newRow as Profile);
          } else if (eventType === "DELETE") {
            setProfile(null);
          }
        }
      )
      .subscribe();

    return () => {
      // remove subscription
      void supabase.removeChannel(channel).catch(() => {});
    };
  }, [user?.id]);

  // inside hooks/useAuth.tsx, above AuthProvider or above signup function
const createPersonalGroupForUser = async (userId: string, email?: string | null) => {
  // You can choose default limits here
  const { error } = await supabase
    .from("groups")
    .insert({
      user_id: userId,
      name: "Personal",
      daily_limit: 0,
      monthly_limit: 0,
      total_group_expense: 0,
    })
    .select()
    .single();

  if (error) {
    console.warn("createPersonalGroupForUser error:", error.message ?? error);
  }
};

  // ARGUMENT ORDER: (email, password, name)
 // ARGUMENT ORDER: (email, password, name)
const signup = async (email: string, password: string, name?: string) => {
  // v2 signUp shape
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name ?? null },
    },
  });

  if (error) throw error;

  const userId = data?.user?.id;
  if (userId) {
    // 1) Create / upsert profile row
    const payload = { id: userId, email, name: name ?? null };
    const { error: upsertError } = await supabase.from("profiles").upsert(payload).select();
    if (upsertError) throw upsertError;

    // 2) Create personal group for this user (BALANCE group)
    await createPersonalGroupForUser(userId, email);
  }
  // Auth state listener will automatically update user/profile state
};


  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    // Removed manual setUser/fetchProfile calls, relying on onAuthStateChange listener.
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user?.id) throw new Error("Not authenticated");
    const payload = { id: user.id, ...updates };
    // do upsert then select to satisfy TypeScript + Postgrest v2
    const { error } = await supabase.from("profiles").upsert(payload).select();
    if (error) throw error;
    await fetchProfile(user.id);
  };

  const value: AuthContextType = {
    user,
    profile,
    isLoading,
    signup,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};