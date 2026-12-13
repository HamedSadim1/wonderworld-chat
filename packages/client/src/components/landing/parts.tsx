import type { ComponentType, ReactNode } from "react";
import { Reveal } from "./Reveal";

export type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

type SectionProps = {
  children: ReactNode;
  id?: string;
};

export const Section = ({ children, id }: SectionProps) => (
  <section id={id} className="scroll-mt-4 border-t border-hairline">
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <Reveal>{children}</Reveal>
    </div>
  </section>
);

type SectionHeadProps = {
  title: string;
  intro?: string;
};

export const SectionHead = ({ title, intro }: SectionHeadProps) => (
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

type IconTileProps = {
  icon: IconComponent;
  tone: "red" | "sunk";
};

export const IconTile = ({ icon: Icon, tone }: IconTileProps) => (
  <span
    className={`flex size-9 shrink-0 items-center justify-center rounded-[6px] ${
      tone === "red" ? "bg-red-soft text-red" : "bg-sunk text-ink"
    }`}
  >
    <Icon className="size-[1.125rem]" aria-hidden="true" />
  </span>
);
