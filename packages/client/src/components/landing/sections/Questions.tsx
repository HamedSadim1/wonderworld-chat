import { MessageSquare } from "lucide-react";
import { LANDING_QUESTIONS } from "@/lib/constants";
import { NL } from "@/lib/locales/nl";
import { Section, SectionHead } from "../parts";

type QuestionsProps = {
  onAsk: (prompt?: string) => void;
};

export const Questions = ({ onAsk }: QuestionsProps) => (
  <Section id="vragen">
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <SectionHead
        title={NL.landing.questionsTitle}
        intro={NL.landing.questionsIntro}
      />
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {LANDING_QUESTIONS.map((question) => (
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
);
