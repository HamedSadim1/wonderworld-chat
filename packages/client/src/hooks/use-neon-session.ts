import { useCallback, useEffect, useState } from "react";
import { authClient, isAuthConfigured } from "@/lib/neon";

export type NeonUser = {
  name: string;
  email: string;
};

/**
 * The Neon Auth session of this browser. Sign-up and sign-in use the branch
 * Auth API; the token itself is fetched per request by `getAuthHeaders`.
 */
export const useNeonSession = () => {
  const [user, setUser] = useState<NeonUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const describe = (): string =>
    isAuthConfigured ? "" : "Geen Neon Auth URL in deze build.";

  const refresh = useCallback(async () => {
    if (!authClient) return;
    try {
      const { data } = await authClient.getSession();
      setUser(
        data?.user ? { name: data.user.name, email: data.user.email } : null
      );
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
        if (cancelled) return;
        setUser(
          data?.user ? { name: data.user.name, email: data.user.email } : null
        );
      })
      .catch((sessionError: unknown) => {
        console.error(sessionError);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!authClient) {
        setError(describe());
        return false;
      }

      setBusy(true);
      setError("");
      try {
        const { error: authError } = await authClient.signIn.email({
          email,
          password,
        });
        if (authError)
          throw new Error(authError.message ?? "Inloggen lukte niet");
        await refresh();
        return true;
      } catch (signInError) {
        setError(
          signInError instanceof Error
            ? signInError.message
            : "Inloggen lukte niet"
        );
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh]
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      if (!authClient) {
        setError(describe());
        return false;
      }

      setBusy(true);
      setError("");
      try {
        const { error: authError } = await authClient.signUp.email({
          name,
          email,
          password,
        });
        if (authError) {
          throw new Error(authError.message ?? "Registreren lukte niet");
        }
        await refresh();
        return true;
      } catch (signUpError) {
        setError(
          signUpError instanceof Error
            ? signUpError.message
            : "Registreren lukte niet"
        );
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh]
  );

  const signOut = useCallback(async () => {
    if (!authClient) return;
    await authClient.signOut();
    setUser(null);
  }, []);

  return { user, busy, error, signIn, signUp, signOut, refresh };
};
