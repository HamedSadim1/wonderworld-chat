import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { ComposerPanel } from "./ComposerPanel";
import { CITY } from "@/lib/constants";
import { countFree, nextSlotDays } from "@/lib/slots";
import { NL } from "@/lib/locales/nl";

type SlotPickerProps = {
  onClose: () => void;
};

const firstLoket = CITY.loketten[0];

/**
 * Free moments of a counter, as an example. The city books appointments on
 * eloket.antwerpen.be and publishes no free slots, so the marks here are a
 * demo and the note under the grid says so.
 */
export const SlotPicker = ({ onClose }: SlotPickerProps) => {
  const [loketName, setLoketName] = useState<string>(firstLoket?.name ?? "");
  const [dayIndex, setDayIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const days = nextSlotDays(loketName);
  const day = days[dayIndex] ?? days[0];
  const loket = CITY.loketten.find((item) => item.name === loketName);

  const pickLoket = (name: string) => {
    setLoketName(name);
    setDayIndex(0);
    setPicked(null);
  };

  return (
    <ComposerPanel
      icon={CalendarClock}
      title={NL.chat.slotsTitle}
      body={NL.chat.slotsSelectLoket}
      onClose={onClose}
      closeLabel={NL.chat.slotsClose}
    >
      <div className="mt-2.5 flex flex-wrap items-center gap-2 pl-6">
        <label htmlFor="slot-loket" className="sr-only">
          {NL.chat.slotsLoket}
        </label>
        <select
          id="slot-loket"
          value={loketName}
          onChange={(event) => pickLoket(event.target.value)}
          className="max-w-full rounded-control border border-hairline bg-sheet px-2 py-1.5 font-sans text-xs text-ink focus-visible:border-red focus-visible:outline-none"
        >
          {CITY.loketten.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap gap-1.5">
          {days.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setDayIndex(index);
                setPicked(null);
              }}
              aria-pressed={index === dayIndex}
              aria-label={`${item.label}, ${countFree(item)} vrij`}
              className={`rounded-full border px-2 py-1 font-sans text-xs transition-colors ${
                index === dayIndex
                  ? "border-red bg-red-soft text-red"
                  : "border-hairline bg-sheet text-ink-soft hover:border-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
              <span className="ml-1 tabular-nums text-ink-muted">
                {countFree(item)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {day ? (
        <div className="mt-2.5 pl-6">
          <ul className="flex flex-wrap gap-1.5">
            {day.slots.map((slot) => (
              <li key={slot.time}>
                <button
                  type="button"
                  onClick={() => setPicked(slot.time)}
                  disabled={!slot.free}
                  aria-label={`${slot.time} ${
                    slot.free ? NL.chat.slotsFree : NL.chat.slotsBusy
                  }`}
                  aria-pressed={picked === slot.time}
                  className={`min-w-[3.5rem] rounded-control border px-2 py-1 font-sans text-xs tabular-nums transition-colors ${
                    slot.free
                      ? picked === slot.time
                        ? "border-red bg-red text-sheet"
                        : "border-hairline bg-sheet text-ink hover:border-red hover:text-red"
                      : "cursor-not-allowed border-transparent bg-hairline/40 text-ink-muted line-through"
                  }`}
                >
                  {slot.time}
                </button>
              </li>
            ))}
          </ul>

          <p
            aria-live="polite"
            className="mt-2 font-sans text-xs leading-relaxed text-ink"
          >
            {picked ? NL.chat.slotsPicked(picked) : NL.chat.slotsPickPrompt}
          </p>

          {picked && (
            <a
              href={CITY.productsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block font-sans text-xs font-semibold text-red underline underline-offset-2 hover:text-red-deep"
            >
              {NL.chat.slotsBook}
            </a>
          )}
        </div>
      ) : (
        <p className="mt-2 pl-6 font-sans text-xs leading-relaxed text-ink-muted">
          {NL.chat.slotsNone}
        </p>
      )}

      <p className="mt-2 border-t border-hairline pt-2 pl-6 font-sans text-[11px] leading-relaxed text-ink-muted">
        {NL.chat.slotsNote}
        {loket ? ` ${loket.name}.` : ""}
      </p>
    </ComposerPanel>
  );
};
