import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createTakacycleSupabaseClient } from "@takacycle/supabase-client";
import { createOfflineSupabaseClient } from "./offline-supabase";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

type SupabaseClient = ReturnType<typeof createTakacycleSupabaseClient>;

/**
 * Front-end-only mode: when the publishable key is absent/empty the app runs
 * against the offline demo client (see lib/offline-supabase.ts) instead of
 * crashing at boot. The screens keep their exact real shapes; data simply
 * resolves to healthy empty states until the team's key is dropped into .env.
 */
const OFFLINE = !supabaseUrl || !supabasePublishableKey;

export const supabase: SupabaseClient = OFFLINE
  ? (createOfflineSupabaseClient() as unknown as SupabaseClient)
  : createTakacycleSupabaseClient({
      url: supabaseUrl,
      anonKey: supabasePublishableKey,
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });

export const isOfflineMode = OFFLINE;
