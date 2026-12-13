import { useEffect, useState } from "react";
import { ChatBot } from "./components/chat";
import { LandingPage } from "./components/landing";
import { ExternalLink, textLinkClass } from "./components/ui";
import { CITY, SITE } from "./lib/constants";
import { formatHours } from "./lib/format";
import { NL } from "./lib/locales/nl";

type View = "start" | "gesprek";

const getView = (): View =>
  window.location.hash.startsWith("#/gesprek") ? "gesprek" : "start";

const getPromptFromHash = (): string | null => {
  const query = window.location.hash.split("?")[1];
  const value = new URLSearchParams(query ?? "").get("q")?.trim();
  return value ? value : null;
};

/** Moves focus to the chat title so a screen reader announces the new view. */
const focusChatTitle = () => {
  requestAnimationFrame(() => {
    document.getElementById("chat-title")?.focus();
  });
};

const CityFacts = () => {
  return (
    <aside className="hidden lg:sticky lg:top-6 lg:block lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto lg:pr-2">
      <section>
        <h2 className="font-sans text-xs font-semibold tracking-wide text-ink-muted">
          {NL.city.districtsTitle}
        </h2>
        <ul className="mt-2 space-y-0.5 font-sans text-[0.8125rem]">
          {CITY.districts.map((district) => (
            <li
              key={district.name}
              className="flex items-baseline justify-between gap-3 text-ink-soft"
            >
              <span>{district.name}</span>
              <span className="tabular-nums text-ink-muted">
                {district.postal}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 font-sans text-xs leading-relaxed text-ink-muted">
          {NL.city.districtsNote}
        </p>
      </section>

      <section className="mt-5 border-t border-hairline pt-4">
        <h2 className="font-sans text-xs font-semibold tracking-wide text-ink-muted">
          {NL.city.countersTitle}
        </h2>
        <p className="mt-2 font-sans text-[0.8125rem] leading-relaxed text-ink-soft">
          {NL.city.countersNote}
        </p>
        <ul className="mt-3 space-y-2 font-sans text-[0.8125rem]">
          {CITY.loketten.map((loket) => (
            <li key={loket.name}>
              <p className="font-medium text-ink">{loket.name}</p>
              <p className="text-xs leading-snug text-ink-muted">
                {loket.address}
              </p>
              <p className="text-xs leading-snug text-ink-muted">
                {formatHours(loket.hours)}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 font-sans text-xs leading-relaxed text-ink-muted">
          {NL.city.countersExtra}
        </p>
        <ExternalLink
          href={CITY.lokettenUrl}
          className={`${textLinkClass} mt-2 inline-block font-sans text-[0.8125rem]`}
        >
          {NL.city.countersLink}
        </ExternalLink>
      </section>

      <section className="mt-5 border-t border-hairline pt-4">
        <h2 className="font-sans text-xs font-semibold tracking-wide text-ink-muted">
          {NL.city.linksTitle}
        </h2>
        <ul className="mt-2 space-y-1 font-sans text-[0.8125rem]">
          {CITY.links.map((link) => (
            <li key={link.href}>
              <ExternalLink
                href={link.href}
                className="text-ink-soft underline-offset-4 transition-colors hover:text-red hover:underline"
              >
                {link.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};

const navLinkClass = (active: boolean) =>
  `rounded-[4px] px-3 py-1.5 font-medium transition-colors ${
    active
      ? "bg-sheet text-red"
      : "text-sheet/90 hover:bg-sheet/10 hover:text-sheet"
  }`;

function App() {
  const [view, setView] = useState<View>(getView);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(
    getPromptFromHash
  );

  useEffect(() => {
    const onHashChange = () => {
      setView(getView());
      if (window.location.hash.startsWith("#/")) {
        window.scrollTo({ top: 0 });
      }
      if (getView() === "gesprek") {
        focusChatTitle();
      }
    };

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const openChat = (prompt?: string) => {
    if (prompt) setPendingPrompt(prompt);
    if (window.location.hash !== "#/gesprek") {
      window.location.hash = "#/gesprek";
    }
    setView("gesprek");
    window.scrollTo({ top: 0 });
    focusChatTitle();
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#inhoud"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-20 focus:rounded-control focus:bg-sheet focus:px-3 focus:py-2 focus:font-sans focus:text-sm focus:text-red"
      >
        {NL.app.skipToContent}
      </a>

      <header className="relative overflow-hidden bg-red text-sheet">
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <a
              href="#/"
              className="font-sans text-xl font-bold leading-none tracking-tight underline-offset-4 hover:underline"
            >
              {SITE.name}
            </a>
            <p className="font-sans text-[0.8125rem] text-sheet/80">
              {NL.app.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-[0.8125rem]">
            <nav
              aria-label={NL.app.menuLabel}
              className="flex items-center gap-1"
            >
              <a
                href="#/"
                aria-current={view === "start" ? "page" : undefined}
                className={navLinkClass(view === "start")}
              >
                {NL.nav.start}
              </a>
              <a
                href="#/gesprek"
                aria-current={view === "gesprek" ? "page" : undefined}
                className={navLinkClass(view === "gesprek")}
              >
                {NL.nav.chat}
              </a>
            </nav>

            <p className="flex items-baseline gap-2">
              <a
                href={CITY.phoneHref}
                className="font-semibold tabular-nums underline-offset-4 hover:underline focus-visible:outline-sheet"
              >
                {CITY.phone}
              </a>
              <span className="text-sheet/75">{CITY.phoneHours}</span>
            </p>
            <ExternalLink
              href={CITY.website}
              className="rounded-[4px] border border-sheet/40 px-3 py-1.5 font-medium transition-colors hover:border-sheet hover:bg-sheet/10 focus-visible:outline-sheet"
            >
              {NL.app.siteLabel}
            </ExternalLink>
          </div>
        </div>

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full text-sheet/20"
          viewBox="0 0 1000 40"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 28 C 120 18 190 36 300 30 S 470 14 560 24 S 760 38 1000 20"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </header>

      <div id="inhoud" className="flex-1">
        {view === "start" ? <LandingPage onAsk={openChat} /> : null}

        <main
          className={
            view === "gesprek"
              ? "mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-5 sm:px-6 sm:py-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start"
              : "hidden"
          }
        >
          <CityFacts />
          <ChatBot
            initialPrompt={pendingPrompt}
            onPromptSent={() => setPendingPrompt(null)}
          />
        </main>
      </div>

      <footer className="border-t border-hairline">
        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-3 font-sans text-[0.8125rem] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
            <p>
              {NL.app.phoneLabel}{" "}
              <a
                href={CITY.phoneHref}
                className="font-medium tabular-nums text-ink underline-offset-4 hover:underline"
              >
                {CITY.phone}
              </a>{" "}
              of mail{" "}
              <a
                href={`mailto:${CITY.email}`}
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                {CITY.email}
              </a>
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <ExternalLink
                href={SITE.portfolioUrl}
                className="transition-colors hover:text-red"
              >
                {NL.app.portfolioLabel}
              </ExternalLink>
              <ExternalLink
                href={SITE.githubUrl}
                className="transition-colors hover:text-red"
              >
                {NL.app.githubLabel}
              </ExternalLink>
            </div>
          </div>

          <p className="mt-3 border-t border-hairline pt-3 font-sans text-xs leading-relaxed text-ink-muted">
            {NL.app.demoNote} {NL.app.madeBy}{" "}
            <ExternalLink
              href={SITE.portfolioUrl}
              className="underline-offset-4 hover:text-red hover:underline"
            >
              {SITE.author}
            </ExternalLink>
            .
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
