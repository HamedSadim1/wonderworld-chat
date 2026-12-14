import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/neon";
import { NL } from "@/lib/locales/nl";

export type NeonUser = {
  name: string;
  email: string;
};

/** Turn an Auth error into a short Dutch sentence. */
const translateError = (message: string): string => {
  const text = message.toLowerCase();

  if (text.includes("already")) return NL.chat.authEmailTaken;
  if (text.includes("at least") || text.includes("too short")) {
    return NL.chat.authPasswordShort;
  }
  if (text.includes("invalid") || text.includes("incorrect")) {
    return text.includes("password")
      ? NL.chat.authWrongPassword
      : NL.chat.authInvalidEmail;
  }
  return NL.chat.authGenericError;
};

const readUser = (data: {
  user?: { name: string; email: string } | null;
}): NeonUser | null =>
  data.user ? { name: data.user.name, email: data.user.email } : null;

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
      setUser(readUser(data ?? {}));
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
        if (!cancelled) setUser(readUser(data ?? {}));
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
        setError(NL.chat.authGenericError);
        return false;
      }

      setBusy(true);
      setError("");
      try {
        const { error: authError } = await authClient.signIn.email({
          email,
          password,
        });
        if (authError) {
          console.error(authError);
          setError(translateError(authError.message ?? ""));
          return false;
        }
        await refresh();
        return true;
      } catch (signInError) {
        console.error(signInError);
        setError(
          translateError(
            signInError instanceof Error ? signInError.message : ""
          )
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
        setError(NL.chat.authGenericError);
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
          console.error(authError);
          setError(translateError(authError.message ?? ""));
          return false;
        }
        await refresh();
        return true;
      } catch (signUpError) {
        console.error(signUpError);
        setError(
          translateError(
            signUpError instanceof Error ? signUpError.message : ""
          )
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
