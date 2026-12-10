import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface ClientUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  isAdmin: boolean;
}

interface ClientAuth {
  user: ClientUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string; needsConfirm?: boolean }>;
  logout: () => Promise<void>;
}

async function loadUser(): Promise<ClientUser | null> {
  const { data } = await supabase.auth.getUser();
  const u = data.user;
  if (!u) return null;
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", u.id);
  const meta = u.user_metadata as { full_name?: string; name?: string; avatar_url?: string };
  return {
    id: u.id,
    email: u.email ?? "",
    name: meta.full_name || meta.name || (u.email ?? "").split("@")[0] || "Account",
    avatarUrl: meta.avatar_url,
    isAdmin: (roles ?? []).some((r) => r.role === "admin"),
  };
}

/** Signed-in website account (client or admin), backed by Lovable Cloud sign-in. */
export function useClientAuth(): ClientAuth {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const refresh = () => loadUser().then((u) => { if (active) { setUser(u); setIsLoading(false); } });
    const { data: sub } = supabase.auth.onAuthStateChange(() => { setTimeout(refresh, 0); });
    refresh();
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { success: false, error: error.message === "Invalid login credentials" ? "Wrong email or password." : error.message };
    return { success: true };
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: { emailRedirectTo: window.location.origin, data: { full_name: name.trim() } },
    });
    if (error) return { success: false, error: error.message };
    return { success: true, needsConfirm: !data.session };
  }, []);

  const logout = useCallback(async () => { await supabase.auth.signOut(); setUser(null); }, []);

  return { user, isLoading, login, signup, logout };
}
