import { NL } from "@/lib/locales/nl";

type ErrorBannerProps = {
  error: string;
  onRetry: () => void;
};

export const ErrorBanner = ({ error, onRetry }: ErrorBannerProps) => {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-l-2 border-red-deep bg-red-soft px-3.5 py-3">
      <p className="max-w-[58ch] font-sans text-[0.8125rem] leading-relaxed text-ink">
        {error}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-[3px] border border-red-deep/30 px-2.5 py-1 font-sans text-xs font-medium text-red-deep transition-colors hover:bg-red-deep/10"
      >
        {NL.chat.retryLabel}
      </button>
    </div>
  );
};
