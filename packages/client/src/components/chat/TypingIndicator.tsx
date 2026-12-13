import { NL } from "@/lib/locales/nl";

const TypingIndicator = () => {
  return (
    <div
      role="status"
      className="flex items-center gap-2 font-sans text-[0.8125rem] text-ink-muted"
    >
      <span>{NL.chat.typingLabel}</span>
      <span className="flex items-center gap-1" aria-hidden="true">
        <Mark delay="0ms" />
        <Mark delay="160ms" />
        <Mark delay="320ms" />
      </span>
    </div>
  );
};

export default TypingIndicator;

type MarkProps = {
  delay: string;
};

const Mark = ({ delay }: MarkProps) => (
  <span
    className="size-1.5 rounded-[1px] bg-red"
    style={{
      animation: "mark-pulse 1.2s ease-in-out infinite",
      animationDelay: delay,
    }}
  />
);
