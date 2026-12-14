import { CalendarPlus, Mail, Megaphone, Phone } from "lucide-react";
import { ExternalLink } from "@/components/ui";
import { CITY } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { Section } from "../parts";

const iconClass = "mt-0.5 size-4 shrink-0 text-ink-muted";

export const SourcesContact = () => (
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
            <Phone className={iconClass} aria-hidden="true" />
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
            <Mail className={iconClass} aria-hidden="true" />
            <a
              href={`mailto:${CITY.email}`}
              className="underline-offset-4 hover:underline"
            >
              {CITY.email}
            </a>
          </p>
          <p className="flex items-start gap-2">
            <Megaphone className={iconClass} aria-hidden="true" />
            <ExternalLink
              href={CITY.meldingenUrl}
              className="underline-offset-4 hover:text-red hover:underline"
            >
              {NL.landing.meldingenLabel}
            </ExternalLink>
          </p>
          <p className="flex items-start gap-2">
            <CalendarPlus className={iconClass} aria-hidden="true" />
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
);
