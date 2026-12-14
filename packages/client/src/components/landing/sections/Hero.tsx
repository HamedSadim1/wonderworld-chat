import { MessageSquare, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui";
import { QUICK_QUESTIONS } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { Reveal } from "../Reveal";

type HeroProps = {
  onAsk: (prompt?: string) => void;
};

export const Hero = ({ onAsk }: HeroProps) => (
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
              {QUICK_QUESTIONS.map((chip) => (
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
);
