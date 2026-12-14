import { useCallback, useEffect, useId, useRef, useState } from "react";
import { LogIn, LogOut, User, X } from "lucide-react";
import { NL } from "@/lib/locales/nl";
import { useNeonSession } from "@/hooks/use-neon-session";
import { toolbarButtonClass } from "./toolbar";

/**
 * Sign in with a Neon Auth account. A signed-in visitor gets a JWT on every
 * request, so the server stores the conversation with their user id.
 */
export const AccountMenu = () => {
  const { user, busy, error, signIn, signUp, signOut } = useNeonSession();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const titleId = useId();

  // The native dialog handles the focus trap, Escape and the focus return.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // The first field is the useful start, not the close button.
      requestAnimationFrame(() => emailRef.current?.focus());
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // A click on the backdrop (the dialog box itself) closes the panel.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    dialog.addEventListener("click", onBackdropClick);
    return () => dialog.removeEventListener("click", onBackdropClick);
  }, []);

  const close = useCallback(() => dialogRef.current?.close(), []);

  if (user) {
    return (
      <div className="flex items-center gap-1">
        <span
          className="hidden max-w-[11rem] truncate font-sans text-xs text-ink-muted md:inline"
          title={user.email}
        >
          {user.email}
        </span>
        <button
          type="button"
          onClick={() => void signOut()}
          title={NL.chat.signOut}
          className={toolbarButtonClass}
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          <span className="hidden md:inline">{NL.chat.signOut}</span>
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

    if (done) close();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={NL.chat.signIn}
        className={toolbarButtonClass}
      >
        <User className="size-3.5" aria-hidden="true" />
        <span className="hidden md:inline">{NL.chat.signIn}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(23rem,calc(100vw-2rem))] overflow-y-auto rounded-panel border border-hairline bg-sheet p-0 text-ink shadow-xl backdrop:bg-ink/40"
      >
        <form onSubmit={(event) => void submit(event)} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <h2
              id={titleId}
              className="font-sans text-sm font-semibold leading-tight"
            >
              {mode === "signin" ? NL.chat.signInTitle : NL.chat.signUpTitle}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={NL.chat.closeLabel}
              className="-m-1 rounded-[3px] p-1 text-ink-muted transition-colors hover:bg-sunk hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-1 font-sans text-xs leading-relaxed text-ink-muted">
            {NL.chat.signInBody}
          </p>

          {mode === "signup" && (
            <label className="mt-3 block font-sans text-xs text-ink-soft">
              {NL.chat.nameLabel}
              <input
                name="name"
                autoComplete="name"
                className="mt-1 block w-full rounded-control border border-hairline bg-paper px-2.5 py-1.5 font-sans text-sm text-ink outline-none focus:border-red"
              />
            </label>
          )}

          <label className="mt-3 block font-sans text-xs text-ink-soft">
            {NL.chat.emailLabel}
            <input
              ref={emailRef}
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 block w-full rounded-control border border-hairline bg-paper px-2.5 py-1.5 font-sans text-sm text-ink outline-none focus:border-red"
            />
          </label>

          <label className="mt-3 block font-sans text-xs text-ink-soft">
            {NL.chat.passwordLabel}
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              className="mt-1 block w-full rounded-control border border-hairline bg-paper px-2.5 py-1.5 font-sans text-sm text-ink outline-none focus:border-red"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="mt-3 border-l-2 border-red-deep bg-red-soft px-2 py-1.5 font-sans text-xs leading-relaxed text-ink"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-control bg-red px-3 py-2 font-sans text-sm font-semibold text-sheet transition-colors hover:bg-red-deep disabled:opacity-60"
          >
            <LogIn className="size-4" aria-hidden="true" />
            {busy ? NL.chat.authBusy : NL.chat.authSubmit}
          </button>

          <button
            type="button"
            onClick={() =>
              setMode((value) => (value === "signin" ? "signup" : "signin"))
            }
            className="mt-3 w-full font-sans text-xs text-ink-muted underline-offset-2 transition-colors hover:text-red hover:underline"
          >
            {mode === "signin"
              ? NL.chat.switchToSignUp
              : NL.chat.switchToSignIn}
          </button>
        </form>
      </dialog>
    </>
  );
};
