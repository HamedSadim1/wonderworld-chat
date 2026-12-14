import { CITY } from "./constants";

/** One opening range of a counter, in minutes after midnight. */
type OpenRange = { day: string; start: number; end: number };

export type Slot = { time: string; free: boolean };

export type SlotDay = {
  key: string;
  label: string;
  slots: Slot[];
};

const DAY_KEYS = ["zo", "ma", "di", "wo", "do", "vr", "za"] as const;

const SLOT_MINUTES = 30;
const DAYS_AHEAD = 21;

/** "ma 9–15" becomes 540 to 900 minutes on a Monday. */
const parseHours = (hours: string): OpenRange[] => {
  const ranges: OpenRange[] = [];

  for (const part of hours.split("·")) {
    const match = part
      .trim()
      .match(/^(ma|di|wo|do|vr|za|zo)\s+(\d{1,2})\s*[–-]\s*(\d{1,2})$/);
    if (!match) continue;

    ranges.push({
      day: match[1] ?? "",
      start: Number(match[2]) * 60,
      end: Number(match[3]) * 60,
    });
  }

  return ranges;
};

const formatTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60
  ).padStart(2, "0")}`;

/** A stable number for one counter, day and time. */
const seed = (value: string): number => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
};

const dayLabel = new Intl.DateTimeFormat("nl-BE", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

/**
 * The next open days of a counter, with a free or taken mark per slot.
 * The marks are an example: the city books appointments behind a login on
 * eloket.antwerpen.be and publishes no free slots.
 */
export const nextSlotDays = (
  loketName: string,
  count = 5,
  now = new Date()
): SlotDay[] => {
  const loket = CITY.loketten.find((item) => item.name === loketName);
  if (!loket) return [];

  const ranges = parseHours(loket.hours);
  if (ranges.length === 0) return [];

  const days: SlotDay[] = [];
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);

  for (let step = 0; step < DAYS_AHEAD && days.length < count; step += 1) {
    const date = new Date(cursor);
    date.setDate(cursor.getDate() + step);

    const weekday = DAY_KEYS[date.getDay()] ?? "";
    const range = ranges.find((item) => item.day === weekday);
    if (!range) continue;

    const slots: Slot[] = [];
    const key = date.toISOString().slice(0, 10);

    for (
      let minutes = range.start;
      minutes + SLOT_MINUTES <= range.end;
      minutes += SLOT_MINUTES
    ) {
      const time = formatTime(minutes);
      const start = new Date(date);
      start.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);

      // A moment later today is gone, and about half the rest is taken.
      const passed = start.getTime() < now.getTime();
      const taken = seed(`${loket.name}|${key}|${time}`) % 100 < 45;

      slots.push({ time, free: !passed && !taken });
    }

    if (slots.length === 0) continue;
    if (!slots.some((slot) => slot.free)) {
      const first = slots[0];
      if (first) first.free = true;
    }

    days.push({ key, label: dayLabel.format(date), slots });
  }

  return days;
};

export const countFree = (day: SlotDay): number =>
  day.slots.filter((slot) => slot.free).length;
