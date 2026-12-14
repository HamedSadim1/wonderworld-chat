import { useRef, useState, type KeyboardEvent } from "react";
import { NL } from "@/lib/locales/nl";
import { Section, SectionHead } from "../parts";

const PANEL_ID = "werking-paneel";

/**
 * One question, seven stops. The visitor picks a stop and reads what the
 * server and the model do there.
 */
export const Architecture = () => {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const steps = NL.landing.archSteps;
  const step = steps[active] ?? steps[0]!;

  const select = (index: number) => {
    const next = (index + steps.length) % steps.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      select(active + 1);
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      select(active - 1);
    }
    if (event.key === "Home") {
      event.preventDefault();
      select(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      select(steps.length - 1);
    }
  };

  return (
    <Section id="werking">
      <SectionHead title={NL.landing.archTitle} intro={NL.landing.archIntro} />

      <div className="mt-6 grid gap-5 sm:grid-cols-[minmax(0,17rem)_1fr] sm:gap-8">
        <div
          role="tablist"
          aria-label={NL.landing.archTitle}
          aria-orientation="vertical"
          className="flex flex-col border-t border-hairline"
        >
          {steps.map((item, index) => {
            const selected = index === active;

            return (
              <button
                key={item.title}
                ref={(node) => {
                  tabs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`werking-tab-${index}`}
                aria-selected={selected}
                aria-controls={PANEL_ID}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={onKeyDown}
                className={`flex items-baseline gap-3 border-b border-hairline py-3 pr-3 text-left font-sans text-sm transition-colors ${
                  selected
                    ? "border-l-2 border-l-red pl-2.5 font-semibold text-ink"
                    : "border-l-2 border-l-transparent pl-2.5 text-ink-muted hover:text-ink"
                }`}
              >
                <span className="font-mono text-xs text-ink-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item.title}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={PANEL_ID}
          aria-labelledby={`werking-tab-${active}`}
          tabIndex={0}
          className="self-start rounded-panel border border-hairline bg-sheet p-5 sm:p-7"
        >
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-red">
            {NL.landing.archStepLabel} {active + 1} / {steps.length}
          </p>
          <h3 className="mt-2 font-sans text-lg font-semibold leading-tight text-ink">
            {step.title}
          </h3>
          <p className="mt-2 font-sans text-sm leading-relaxed text-ink-soft">
            {step.body}
          </p>
          <ul className="mt-4 flex flex-col gap-2 border-t border-hairline pt-4">
            {step.facts.map((fact) => (
              <li
                key={fact}
                className="flex gap-2.5 font-sans text-sm leading-relaxed text-ink-muted"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 bg-red"
                />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
};
