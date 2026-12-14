import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/neon";
import { NL } from "@/lib/locales/nl";
import { readNeonUser, translateAuthError, type NeonUser } from "@/lib/utils";

export type { NeonUser };

/**
 * The Neon Auth session of this browser. Sign-up and sign-in use the branch
 * Auth API; the token itself is fetched per request by `getAuthHeaders`.
 */
export const useNeonSession = () => {
  const [user, setUser] = useState<NeonUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!authClient) return;
    try {
      const { data } = await authClient.getSession();
      setUser(readNeonUser(data ?? {}));
    } catch (sessionError) {
      console.error(sessionError);
    }
  }, []);

  useEffect(() => {
    if (!authClient) return;
    let cancelled = false;

    // The session is external state, so the first read lands in a callback.
    void authClient
      .getSession()
      .then(({ data }) => {
        if (!cancelled) setUser(readNeonUser(data ?? {}));
      })
      .catch((sessionError: unknown) => {
        console.error(sessionError);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /** One path for sign-in and sign-up: busy, error text and refresh. */
  const runAuth = useCallback(
    async (
      request: (
        client: NonNullable<typeof authClient>
      ) => Promise<{ error: { message?: string } | null }>
    ): Promise<boolean> => {
      if (!authClient) {
        setError(NL.chat.authGenericError);
        return false;
      }

      setBusy(true);
      setError("");
      try {
        const { error: authError } = await request(authClient);
        if (authError) {
          console.error(authError);
          setError(translateAuthError(authError.message ?? ""));
          return false;
        }
        await refresh();
        return true;
      } catch (failure) {
        console.error(failure);
        setError(
          translateAuthError(failure instanceof Error ? failure.message : "")
        );
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh]
  );

  const signIn = useCallback(
    (email: string, password: string) =>
      runAuth((client) => client.signIn.email({ email, password })),
    [runAuth]
  );

  const signUp = useCallback(
    (name: string, email: string, password: string) =>
      runAuth((client) => client.signUp.email({ name, email, password })),
    [runAuth]
  );

  const signOut = useCallback(async () => {
    if (!authClient) return;
    await authClient.signOut();
    setUser(null);
  }, []);

  return { user, busy, error, signIn, signUp, signOut, refresh };
};
