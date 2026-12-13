import type { ComponentType, ReactNode } from "react";
import {
  BookOpen,
  CalendarPlus,
  CreditCard,
  FileCheck2,
  Keyboard,
  Link2,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { buttonVariants, ExternalLink } from "@/components/ui";
import { CITY, SITE } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { Reveal } from "./Reveal";

type LandingPageProps = {
  onAsk: (prompt?: string) => void;
};

type Icon = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const FACT_ICONS: Icon[] = [FileCheck2, MapPin, CreditCard];
const HOW_ICONS: Icon[] = [Keyboard, BookOpen, Link2];

const Section = ({ children, id }: { children: ReactNode; id?: string }) => (
  <section id={id} className="scroll-mt-4 border-t border-hairline">
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <Reveal>{children}</Reveal>
    </div>
  </section>
);

const SectionHead = ({ title, intro }: { title: string; intro?: string }) => (
  <div className="max-w-[56ch]">
    <h2 className="font-sans text-[1.5rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.875rem]">
      {title}
    </h2>
    {intro ? (
      <p className="mt-2.5 font-sans text-[0.9375rem] leading-relaxed text-ink-muted">
        {intro}
      </p>
    ) : null}
  </div>
);

const IconTile = ({
  icon: Icon,
  tone,
}: {
  icon: Icon;
  tone: "red" | "sunk";
}) => (
  <span
    className={`flex size-9 shrink-0 items-center justify-center rounded-[6px] ${
      tone === "red" ? "bg-red-soft text-red" : "bg-sunk text-ink"
    }`}
  >
    <Icon className="size-[1.125rem]" aria-hidden="true" />
  </span>
);

export const LandingPage = ({ onAsk }: LandingPageProps) => {
  return (
    <div className="bg-paper">
      <section className="border-b border-hairline">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-16">
          <div className="min-w-0 max-w-[36rem]">
            <Reveal>
              <h1 className="break-words font-sans text-[2.75rem] font-bold leading-[0.98] tracking-[-0.03em] text-ink sm:text-[3.5rem] lg:text-[4rem]">
                {NL.landing.heroTitle}
              </h1>
            </Reveal>

            <Reveal delay={70}>
              <p className="mt-5 max-w-[31rem] font-sans text-[1.0625rem] leading-relaxed text-ink-soft">
                {NL.landing.heroBody}
              </p>
            </Reveal>

            <Reveal delay={140}>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <button
                  type="button"
                  onClick={() => onAsk()}
                  className={buttonVariants({ size: "lg" })}
                >
                  <MessageSquare className="size-4" aria-hidden="true" />
                  {NL.landing.heroPrimary}
                </button>
                <a
                  href="#loketten"
                  className="font-sans text-sm font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-red hover:decoration-red"
                >
                  {NL.landing.heroSecondary}
                </a>
              </div>
              <p className="mt-4 flex items-start gap-2 font-sans text-xs leading-relaxed text-ink-muted">
                <ShieldCheck
                  className="mt-px size-3.5 shrink-0 text-ok"
                  aria-hidden="true"
                />
                {NL.landing.heroNote}
              </p>
            </Reveal>

            <Reveal delay={210}>
              <div className="mt-9 border-t border-hairline pt-4">
                <p className="font-sans text-xs font-medium text-ink-muted">
                  {NL.landing.heroTryLabel}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {NL.landing.heroChips.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => onAsk(chip.prompt)}
                      className="rounded-full border border-hairline bg-sheet px-3 py-1.5 font-sans text-[0.8125rem] text-ink-soft transition-colors hover:border-red hover:bg-red-soft hover:text-red"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <figure className="min-w-0">
              <div className="rounded-panel border border-hairline bg-sheet p-1.5 shadow-[0_20px_45px_-24px_rgba(22,22,22,0.45)]">
                <img
                  src="/hero.png"
                  alt={NL.landing.heroImageAlt}
                  width={831}
                  height={672}
                  className="block w-full rounded-[5px] border border-hairline bg-sheet"
                />
              </div>
              <figcaption className="mt-3 font-sans text-xs leading-relaxed text-ink-muted">
                {NL.landing.heroImageCaption}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <Section>
        <SectionHead title={NL.landing.factsTitle} />
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {NL.landing.facts.map((fact, index) => {
            const Icon = FACT_ICONS[index] ?? FileCheck2;

            return (
              <div
                key={fact.title}
                className="rounded-panel border border-hairline bg-sheet p-5 transition-[box-shadow,border-color] duration-200 hover:border-ink/20 hover:shadow-[0_14px_30px_-22px_rgba(22,22,22,0.5)]"
              >
                <IconTile icon={Icon} tone="red" />
                <h3 className="mt-4 font-sans text-[1rem] font-semibold tracking-tight text-ink">
                  {fact.title}
                </h3>
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-ink-muted">
                  {fact.body}
                </p>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="vragen">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <SectionHead
            title={NL.landing.questionsTitle}
            intro={NL.landing.questionsIntro}
          />
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {NL.landing.questions.map((question) => (
              <li key={question}>
                <button
                  type="button"
                  onClick={() => onAsk(question)}
                  className="group flex h-full w-full items-start gap-3 rounded-panel border border-hairline bg-sheet px-4 py-3 text-left font-sans text-sm leading-snug text-ink-soft transition-colors hover:border-red hover:bg-red-soft/50 hover:text-ink"
                >
                  <MessageSquare
                    className="mt-0.5 size-4 shrink-0 text-ink-muted transition-colors group-hover:text-red"
                    aria-hidden="true"
                  />
                  <span>{question}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="loketten">
        <SectionHead
          title={NL.landing.countersTitle}
          intro={NL.landing.countersIntro}
        />

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[46rem] border-collapse text-left font-sans text-sm">
            <thead>
              <tr className="border-b border-hairline text-ink-muted">
                <th scope="col" className="py-2 pr-4 font-medium">
                  {NL.landing.tableName}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {NL.landing.tableType}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {NL.landing.tableAddress}
                </th>
                <th scope="col" className="py-2 font-medium">
                  {NL.landing.tableHours}
                </th>
              </tr>
            </thead>
            <tbody>
              {CITY.loketten.map((loket) => (
                <tr
                  key={loket.name}
                  className="border-b border-hairline align-top transition-colors hover:bg-sheet"
                >
                  <th scope="row" className="py-3 pr-4 font-medium text-ink">
                    {loket.name}
                  </th>
                  <td className="py-3 pr-4 text-ink-muted">{loket.type}</td>
                  <td className="py-3 pr-4 text-ink-soft">{loket.address}</td>
                  <td className="py-3 text-ink-soft">
                    {loket.hours.replaceAll(" · ", ", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col gap-2 font-sans text-sm leading-relaxed text-ink-muted">
          <p>{NL.landing.countersNote}</p>
          <p>{NL.landing.countersUnknown}</p>
          <p>
            <ExternalLink
              href={CITY.lokettenUrl}
              className="font-medium text-red underline-offset-4 hover:underline"
            >
              {NL.landing.countersLink}
            </ExternalLink>
          </p>
        </div>
      </Section>

      <Section id="documenten">
        <SectionHead
          title={NL.landing.documentsTitle}
          intro={NL.landing.documentsIntro}
        />

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <table className="w-full border-collapse text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-hairline text-ink-muted">
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {NL.landing.documentName}
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    {NL.landing.priceLabel}
                  </th>
                </tr>
              </thead>
              <tbody>
                {CITY.documents.map((document) => (
                  <tr key={document.name} className="border-b border-hairline">
                    <th
                      scope="row"
                      className="py-2.5 pr-4 font-normal text-ink"
                    >
                      {document.name}
                    </th>
                    <td className="py-2.5 text-right tabular-nums text-ink">
                      {document.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 font-sans text-sm">
              <ExternalLink
                href={CITY.pricesUrl}
                className="font-medium text-red underline-offset-4 hover:underline"
              >
                {NL.landing.documentsLink}
              </ExternalLink>
            </p>
          </div>

          <div className="border-t border-hairline pt-4 lg:border-t-0 lg:pt-0">
            <h3 className="font-sans text-[1.125rem] font-semibold tracking-tight text-ink">
              {NL.landing.stepsTitle}
            </h3>
            <ol className="mt-4">
              {NL.landing.steps.map((step, index) => (
                <li
                  key={step.title}
                  className="border-t border-hairline pt-3 pb-3"
                >
                  <p className="font-sans text-sm font-semibold text-ink">
                    <span className="mr-2 tabular-nums text-red">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {step.title}
                  </p>
                  <p className="mt-1 font-sans text-sm leading-relaxed text-ink-muted">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <SectionHead
            title={NL.landing.districtsTitle}
            intro={NL.landing.districtsIntro}
          />
          <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
            {CITY.districts.map((district) => (
              <li
                key={district.name}
                className="flex items-baseline justify-between gap-4 border-b border-hairline py-2 font-sans text-sm"
              >
                <span className="text-ink-soft">{district.name}</span>
                <span className="tabular-nums text-ink-muted">
                  {district.postal}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <SectionHead title={NL.landing.howTitle} intro={NL.landing.howIntro} />
        <ol className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-3">
          {NL.landing.howSteps.map((step, index) => {
            const Icon = HOW_ICONS[index] ?? BookOpen;

            return (
              <li key={step.title} className="border-t border-hairline pt-4">
                <IconTile icon={Icon} tone="sunk" />
                <p className="mt-3 font-sans text-sm font-semibold text-ink">
                  {step.title}
                </p>
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-ink-muted">
                  {step.body}
                </p>
              </li>
            );
          })}
        </ol>
        <p className="mt-8 max-w-[70ch] border-t border-hairline pt-4 font-sans text-sm leading-relaxed text-ink-muted">
          {NL.landing.techLine}{" "}
          <ExternalLink
            href={SITE.githubUrl}
            className="font-medium text-red underline-offset-4 hover:underline"
          >
            {NL.landing.techLink}
          </ExternalLink>
        </p>
      </Section>

      <Section>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <div>
            <h2 className="font-sans text-[1.5rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.875rem]">
              {NL.landing.sourcesTitle}
            </h2>
            <ul className="mt-4 max-w-[62ch] list-disc space-y-1.5 pl-5 font-sans text-sm leading-relaxed text-ink-soft marker:text-red">
              {NL.landing.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-sm font-semibold text-ink">
              {NL.landing.contactTitle}
            </h3>
            <div className="mt-3 space-y-2.5 border-t border-hairline pt-3 font-sans text-sm text-ink-soft">
              <p className="flex items-start gap-2">
                <Phone
                  className="mt-0.5 size-4 shrink-0 text-ink-muted"
                  aria-hidden="true"
                />
                <span>
                  <a
                    href={CITY.phoneHref}
                    className="font-medium tabular-nums text-ink underline-offset-4 hover:underline"
                  >
                    {CITY.phone}
                  </a>{" "}
                  <span className="text-ink-muted">{CITY.phoneHours}</span>
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Mail
                  className="mt-0.5 size-4 shrink-0 text-ink-muted"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${CITY.email}`}
                  className="underline-offset-4 hover:underline"
                >
                  {CITY.email}
                </a>
              </p>
              <p className="flex items-start gap-2">
                <Megaphone
                  className="mt-0.5 size-4 shrink-0 text-ink-muted"
                  aria-hidden="true"
                />
                <ExternalLink
                  href={CITY.meldingenUrl}
                  className="underline-offset-4 hover:text-red hover:underline"
                >
                  {NL.landing.meldingenLabel}
                </ExternalLink>
              </p>
              <p className="flex items-start gap-2">
                <CalendarPlus
                  className="mt-0.5 size-4 shrink-0 text-ink-muted"
                  aria-hidden="true"
                />
                <ExternalLink
                  href={CITY.productsUrl}
                  className="underline-offset-4 hover:text-red hover:underline"
                >
                  {NL.landing.productsLabel}
                </ExternalLink>
              </p>
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
};
