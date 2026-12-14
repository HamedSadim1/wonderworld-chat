import { CITY } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { Section, SectionHead } from "../parts";

export const Districts = () => (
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
);
