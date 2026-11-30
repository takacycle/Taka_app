import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import type { Session } from "@takacycle/supabase-client";
import type { AppUser } from "@takacycle/types";
import { supabase } from "./supabase";
import { db } from "./db";
import { registerForPushNotifications } from "./push-notifications";

interface AuthContextValue {
  session: Session | null;
  profile: AppUser | null;
  isLoading: boolean;
  signInWithOtp: (phone: string) => Promise<{ error: string | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: string | null }>;
  completeProfile: (fullName: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function loadProfile(userId: string) {
    // Try the full column set first; fall back when the live table
    // predates a column so the profile read never fails wholesale.
    let data: Record<string, unknown> | null = null;
    for (const cols of [
      "id, full_name, phone, organization_id, zone_id, area, created_at",
      "id, full_name, phone, organization_id, zone_id, created_at",
    ]) {
      const { data: row, error } = await supabase.from("app_users").select(cols).eq("id", userId).maybeSingle();
      if (!error) {
        data = row as Record<string, unknown> | null;
        break;
      }
    }

    setProfile(
      data
        ? {
            id: data.id as string,
            fullName: (data.full_name as string) ?? "",
            phone: (data.phone as string) ?? "",
            organizationId: (data.organization_id as string) ?? null,
            zoneId: (data.zone_id as string) ?? null,
            area: (data.area as string) ?? null,
            createdAt: (data.created_at as string) ?? "",
          }
        : null,
    );

    // Fire-and-forget — a denied permission or missing EAS project shouldn't block sign-in.
    if (data) registerForPushNotifications((data.id as string) ?? userId).catch(() => {});
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) {
        await loadProfile(data.session.user.id);
      }
      setIsLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      if (newSession) {
        await loadProfile(newSession.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      isLoading,
      async signInWithOtp(phone: string) {
        const { error } = await supabase.auth.signInWithOtp({ phone });
        return { error: error?.message ?? null };
      },
      async verifyOtp(phone: string, token: string) {
        const { error } = await supabase.auth.verifyOtp({ phone, token, type: "sms" });
        return { error: error?.message ?? null };
      },
      async completeProfile(fullName: string) {
        if (!session) return { error: "Not signed in" };
        // INSERT INTO app_users (id, full_name) ON CONFLICT (id) DO UPDATE
        try {
          await db.upsertInto("app_users", { id: session.user.id, full_name: fullName });
        } catch (e) {
          return { error: e instanceof Error ? e.message : "Couldn't save profile" };
        }
        await loadProfile(session.user.id);
        return { error: null };
      },
      async refreshProfile() {
        if (session) await loadProfile(session.user.id);
      },
      async signOut() {
        await supabase.auth.signOut();
      },
      async deleteAccount() {
        const { error } = await supabase.functions.invoke("delete-account");
        if (error) throw error;
        await supabase.auth.signOut();
      },
    }),
    [session, profile, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
