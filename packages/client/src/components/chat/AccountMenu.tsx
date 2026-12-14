import { useState } from "react";
import { LogIn, LogOut, User } from "lucide-react";
import { NL } from "@/lib/locales/nl";
import { useNeonSession } from "@/hooks/use-neon-session";

/**
 * Sign in with a Neon Auth account. A signed-in visitor gets a JWT on every
 * chat request, so the server stores the conversation with their user id.
 */
export const AccountMenu = () => {
  const { user, busy, error, signIn, signUp, signOut } = useNeonSession();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  if (user) {
    return (
      <div className="flex items-center gap-1">
        <span
          className="hidden max-w-[12rem] truncate font-sans text-[0.6875rem] text-ink-muted sm:inline"
          title={user.email}
        >
          {user.email}
        </span>
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-1.5 rounded-[3px] px-2 py-1 font-sans text-[0.6875rem] font-medium text-ink-muted transition-colors hover:bg-sunk hover:text-red"
        >
          <LogOut className="size-3.5" />
          <span className="hidden sm:inline">{NL.chat.signOut}</span>
        </button>
      </div>
    );
  }

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const name = String(data.get("name") ?? "").trim();

    const done =
      mode === "signin"
        ? await signIn(email, password)
        : await signUp(
            name || email.split("@")[0] || "Bezoeker",
            email,
            password
          );

    if (done) setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-[3px] px-2 py-1 font-sans text-[0.6875rem] font-medium text-ink-muted transition-colors hover:bg-sunk hover:text-red"
      >
        <User className="size-3.5" />
        <span className="hidden sm:inline">{NL.chat.signIn}</span>
      </button>

      {open && (
        <form
          onSubmit={(event) => void submit(event)}
          className="absolute right-0 z-20 mt-2 w-64 rounded-control border border-hairline bg-sheet p-3 shadow-lg"
        >
          <p className="font-sans text-xs font-semibold text-ink">
            {mode === "signin" ? NL.chat.signInTitle : NL.chat.signUpTitle}
          </p>
          <p className="mt-1 font-sans text-[0.6875rem] leading-relaxed text-ink-muted">
            {NL.chat.signInBody}
          </p>

          {mode === "signup" && (
            <label className="mt-2 block font-sans text-[0.6875rem] text-ink-muted">
              {NL.chat.nameLabel}
              <input
                name="name"
                autoComplete="name"
                className="mt-1 w-full rounded-[3px] border border-hairline bg-paper px-2 py-1.5 font-sans text-xs text-ink outline-none focus:border-red"
              />
            </label>
          )}

          <label className="mt-2 block font-sans text-[0.6875rem] text-ink-muted">
            {NL.chat.emailLabel}
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 w-full rounded-[3px] border border-hairline bg-paper px-2 py-1.5 font-sans text-xs text-ink outline-none focus:border-red"
            />
          </label>

          <label className="mt-2 block font-sans text-[0.6875rem] text-ink-muted">
            {NL.chat.passwordLabel}
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              className="mt-1 w-full rounded-[3px] border border-hairline bg-paper px-2 py-1.5 font-sans text-xs text-ink outline-none focus:border-red"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="mt-2 font-sans text-[0.6875rem] text-red"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[3px] bg-red px-3 py-1.5 font-sans text-xs font-semibold text-sheet disabled:opacity-60"
          >
            <LogIn className="size-3.5" />
            {busy ? NL.chat.authBusy : NL.chat.authSubmit}
          </button>

          <button
            type="button"
            onClick={() =>
              setMode((value) => (value === "signin" ? "signup" : "signin"))
            }
            className="mt-2 w-full font-sans text-[0.6875rem] text-ink-muted underline-offset-2 hover:text-red hover:underline"
          >
            {mode === "signin"
              ? NL.chat.switchToSignUp
              : NL.chat.switchToSignIn}
          </button>
        </form>
      )}
    </div>
  );
};
