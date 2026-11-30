/**
 * Offline demo client — front-end-only mode (no Supabase key configured).
 *
 * Every call site keeps its real shape (query chains, auth flows, rpc) but
 * resolves locally with empty/neutral data instead of touching the network.
 * This keeps the UI sprint unblocked until the team's publishable key lands.
 *
 * Behaviour:
 *  - queries (.from/.rpc): thenable chains resolving `{ data: [], error: null }`
 *    (maybeSingle resolves `null`, single resolves an `{ message }` error)
 *  - auth: starts signed OUT so intro → onboarding → sign-up can be walked;
 *    signInWithOtp succeeds, verifyOtp tosses a demo session in, listeners
 *    are notified just like the real client, signOut returns to signed-out.
 *  - app_users: the ONE table that persists in-memory — completeProfile's
 *    update is stored and loadProfile's select resolves it, so the demo
 *    walks the exact same guards as production (name asked ONCE during
 *    sign-up; complete-profile only appears if a name truly never landed).
 */
type SessionLike = { user: { id: string; [k: string]: unknown } };
type AuthChangeEventLike = string;
type AuthListener = (event: AuthChangeEventLike, session: SessionLike | null) => void;

const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

type QueryResult = { data: unknown; error: { message: string } | null };

export interface OfflineAuthShape {
  getSession(): Promise<{ data: { session: SessionLike | null }; error: null }>;
  onAuthStateChange(callback: AuthListener): {
    data: { subscription: { unsubscribe(): void } };
  };
  signInWithOtp(_options: { phone: string }): Promise<{ data: object; error: null }>;
  verifyOtp(_options: { phone: string; token: string; type: string }): Promise<{
    data: { session: SessionLike | null };
    error: null;
  }>;
  signOut(): Promise<{ error: null }>;
}

export function createOfflineSupabaseClient() {
  const listeners = new Set<AuthListener>();
  let signedIn = false;

  const broadcast = (event: AuthChangeEventLike, session: SessionLike | null) => {
    for (const listener of listeners) listener(event, session);
  };

  const session = (): SessionLike | null =>
    signedIn ? { user: { id: DEMO_USER_ID, phone: "+233550000000" } } : null;

  /** A thenable that answers any chained method with an empty result. */
  function makeQuery(): unknown {
    const empty: QueryResult = { data: [], error: null };
    const target: Record<string, unknown> = {
      maybeSingle: () => Promise.resolve({ data: null, error: null }),
      single: () => Promise.resolve({ data: null, error: { message: "Offline demo mode" } }),
      then: (
        resolve?: (value: QueryResult) => unknown,
        reject?: (reason?: unknown) => unknown,
      ) => Promise.resolve(empty).then(resolve, reject),
      catch: (reject?: (reason?: unknown) => unknown) => Promise.resolve(empty).catch(reject),
      finally: (done?: () => void) => Promise.resolve(empty).finally(done),
    };
    return new Proxy(target, {
      get(cache, prop) {
        if (prop in cache) return cache[prop as string];
        cache[prop as string] = (..._args: unknown[]) => makeQuery();
        return cache[prop as string];
      },
    });
  }

  const auth: OfflineAuthShape & Record<string, unknown> = {
    getSession: () => Promise.resolve({ data: { session: session() }, error: null }),
    onAuthStateChange: (callback) => {
      listeners.add(callback);
      return {
        data: {
          subscription: {
            unsubscribe: () => void listeners.delete(callback),
          },
        },
      };
    },
    signInWithOtp: () => {
      // Mirror the on_auth_user_created trigger (init_schema.sql): a phone-OTP
      // signup creates the app_users row up front, with an empty name — the
      // exact gap complete-profile exists to fill. Without this row,
      // loadProfile resolves null and the demo drifts from prod's guards.
      profileRow =
        profileRow ??
        {
          id: DEMO_USER_ID,
          full_name: "",
          phone: "+233550000000",
          created_at: new Date().toISOString(),
        };
      return Promise.resolve({ data: {}, error: null });
    },
    verifyOtp: () => {
      signedIn = true;
      broadcast("SIGNED_IN", session());
      return Promise.resolve({ data: { session: session() }, error: null });
    },
    signOut: () => {
      signedIn = false;
      broadcast("SIGNED_OUT", null);
      return Promise.resolve({ error: null });
    },
  };

  /* ------------------------------------------------------------------
   * app_users — the one persisted table (in-memory, demo session scope).
   * Supports the chains auth-context and db.ts actually run:
   *   .select("…").eq("id", id).maybeSingle()  → the stored row (or null)
   *   .update({ … }).eq("id", id)              → applies and resolves ok
   *   .upsert({ … }, { onConflict: "id" })     → create-or-merge, ok
   * ------------------------------------------------------------------ */
  let profileRow: Record<string, unknown> | null = null;

  function appUsersChain(): Record<string, unknown> {
    const pending: { update?: Record<string, unknown> } = {};
    const chain: Record<string, unknown> = {
      select: (_cols: string) => chain,
      update: (payload: Record<string, unknown>) => {
        pending.update = payload;
        return chain;
      },
      upsert: (payload: Record<string, unknown>) => {
        // INSERT INTO app_users (…) ON CONFLICT (id) DO UPDATE — what
        // db.upsertInto runs. Merge now; the awaited `then` below still
        // resolves an ok result.
        profileRow = profileRow
          ? { ...profileRow, ...payload }
          : {
              id: DEMO_USER_ID,
              phone: "+233550000000",
              created_at: new Date().toISOString(),
              ...payload,
            };
        return chain;
      },
      eq: (_col: string, _value: unknown) => chain,
      maybeSingle: () => Promise.resolve({ data: profileRow, error: null }),
      single: () =>
        Promise.resolve({
          data: profileRow,
          error: profileRow ? null : { message: "Offline demo mode" },
        }),
      then: (
        resolve?: (value: QueryResult) => unknown,
        reject?: (reason?: unknown) => unknown,
      ) => {
        if (pending.update) {
          profileRow = profileRow
            ? { ...profileRow, ...pending.update }
            : {
                id: DEMO_USER_ID,
                phone: "+233550000000",
                created_at: new Date().toISOString(),
                ...pending.update,
              };
        }
        return Promise.resolve({ data: null, error: null }).then(resolve, reject);
      },
      catch: (reject?: (reason?: unknown) => unknown) =>
        Promise.resolve({ data: null, error: null }).catch(reject),
      finally: (done?: () => void) => Promise.resolve({ data: null, error: null }).finally(done),
    };
    return chain;
  }

  /* Everything else answers with an inert default (functions.invoke fails
   * softly; channels resolve empty). */
  return {
    auth,
    from: (table: string) => (table === "app_users" ? appUsersChain() : makeQuery()),
    rpc: (..._args: unknown[]) => makeQuery(),
    channel: (..._args: unknown[]) => makeQuery(),
    removeChannel: () => undefined,
    functions: {
      invoke: () => Promise.resolve({ data: null, error: { message: "Offline demo mode" } }),
    },
  } as unknown;
}
