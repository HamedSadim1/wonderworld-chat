import { ChatBot } from "./components/chat";
import { ExternalLink } from "./components/ui";
import { CITY, SITE } from "./lib/constants";
import { NL } from "./lib/locales/nl";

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
                {loket.hours}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 font-sans text-xs leading-relaxed text-ink-muted">
          {NL.city.countersExtra}
        </p>
        <ExternalLink
          href={CITY.lokettenUrl}
          className="mt-2 inline-block font-sans text-[0.8125rem] font-medium text-red underline-offset-4 hover:underline"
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

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="relative overflow-hidden bg-red text-sheet">
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="font-sans text-xl font-bold leading-none tracking-tight">
              {SITE.name}
            </p>
            <p className="font-sans text-[0.8125rem] text-sheet/80">
              {NL.app.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-[0.8125rem]">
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

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 px-4 py-5 sm:px-6 sm:py-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
        <CityFacts />
        <ChatBot />
      </main>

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
