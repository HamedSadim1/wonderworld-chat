import { CreditCard, FileCheck2, MapPin } from "lucide-react";
import { NL } from "@/lib/locales/nl";
import { IconTile, Section, SectionHead, type IconComponent } from "../parts";

const ICONS: IconComponent[] = [FileCheck2, MapPin, CreditCard];

export const Facts = () => (
  <Section>
    <SectionHead title={NL.landing.factsTitle} />
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {NL.landing.facts.map((fact, index) => {
        const Icon = ICONS[index] ?? FileCheck2;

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
);
