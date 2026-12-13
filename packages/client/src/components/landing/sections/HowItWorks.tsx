import { BookOpen, Keyboard, Link2 } from "lucide-react";
import { ExternalLink } from "@/components/ui";
import { SITE } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { IconTile, Section, SectionHead, type IconComponent } from "../parts";

const ICONS: IconComponent[] = [Keyboard, BookOpen, Link2];

export const HowItWorks = () => (
  <Section>
    <SectionHead title={NL.landing.howTitle} intro={NL.landing.howIntro} />
    <ol className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-3">
      {NL.landing.howSteps.map((step, index) => {
        const Icon = ICONS[index] ?? BookOpen;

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
);
