/**
 * One source for the values that both the client and the server need.
 * A change here reaches the page and the API at the same time.
 */

export const PROMPT_LIMITS = {
  min: 5,
  max: 1000,
} as const;

/** The model the app starts with, also when Ollama reports no list. */
export const DEFAULT_MODEL = "gemma3:4b";

/** The paths the server exposes and the client calls. */
export const API_ROUTES = {
  health: "/api/health",
  models: "/api/models",
  chat: "/api/chat",
  authSession: "/api/session",
  history: "/api/history",
  export: "/api/export",
  live: "/api/live",
  neonFunction: "/api/function",
} as const;

type Question = {
  text: string;
  /** Shown as a chip in the hero. */
  quickLabel?: string;
  /** Offered in the empty chat. */
  inChat?: boolean;
};

/**
 * The questions the landing page lists and the chat offers. `quickLabel` marks
 * the three that also appear as a chip in the hero, so the text lives once.
 */
export const QUESTIONS: readonly Question[] = [
  {
    text: "Hoe vraag ik een identiteitskaart aan?",
    quickLabel: "eID aanvragen",
    inChat: true,
  },
  { text: "Wat kost een Kids-ID?", quickLabel: "Kids-ID prijs" },
  { text: "Waar is het stadsloket in Borgerhout?" },
  { text: "Is het loket in Linkeroever morgen open?" },
  {
    text: "Hoe meld ik sluikstort in mijn straat?",
    quickLabel: "Sluikstort melden",
    inChat: true,
  },
  { text: "Waar kan ik mijn adres wijzigen?", inChat: true },
  { text: "Waar is het dichtstbijzijnde stadsloket?", inChat: true },
];

/* ------------------------------------------------------------------ *
 * City facts. The page, the API and the prompt all read this list, so one
 * change reaches every place that mentions it.
 * ------------------------------------------------------------------ */

export type WeekdayKey = "ma" | "di" | "wo" | "do" | "vr" | "za" | "zo";

/** Opening range in whole hours; `null` is a closed day. */
export type DayHours = { start: number; end: number } | null;

export type WeekHours = Record<WeekdayKey, DayHours>;

export type LoketType = "regioloket" | "stadsloket";

export type Loket = {
  name: string;
  type: LoketType;
  address: string;
  lat: number;
  lng: number;
  /** `null` when the hours are not published on antwerpen.be. */
  hours: WeekHours | null;
};

export type District = { name: string; postal: string };

export type DocumentPrice = { name: string; price: string };

export const WEEKDAYS: readonly WeekdayKey[] = [
  "ma",
  "di",
  "wo",
  "do",
  "vr",
  "za",
  "zo",
];

export const LOCALE = "nl-BE";

/** The phone number, the mailbox and the pages the answers link to. */
export const CONTACT = {
  phone: "03 22 11 333",
  phoneHref: "tel:+3232211333",
  phoneHours: "ma–vr 9 tot 17",
  email: "info@antwerpen.be",
  website: "https://www.antwerpen.be",
  lokettenUrl: "https://www.antwerpen.be/loketten",
  pricesUrl: "https://www.antwerpen.be/info/prijzen-attesten-en-documenten",
  productsUrl: "https://www.antwerpen.be/producten",
  addressesUrl: "https://www.antwerpen.be/adressen-en-openingsuren",
  meldingenUrl: "https://meldingen.antwerpen.be",
  eLoketUrl: "https://eloket.antwerpen.be",
} as const;

/** The four regioloketten share one week. */
const REGIO_WEEK: WeekHours = {
  ma: { start: 9, end: 15 },
  di: { start: 12, end: 20 },
  wo: { start: 8, end: 17 },
  do: { start: 12, end: 20 },
  vr: { start: 8, end: 14 },
  za: { start: 8, end: 12 },
  zo: null,
};

export const LOKETTEN: readonly Loket[] = [
  {
    name: "Antwerpen-Harmonie",
    type: "regioloket",
    address: "Harmoniepark 1, 2018 Antwerpen",
    lat: 51.202156,
    lng: 4.4112534,
    hours: REGIO_WEEK,
  },
  {
    name: "Deurne",
    type: "regioloket",
    address: "Maurice Dequeeckerplein 1, 2100 Deurne",
    lat: 51.2187944,
    lng: 4.4598779,
    hours: REGIO_WEEK,
  },
  {
    name: "Merksem",
    type: "regioloket",
    address: "Burgemeester Jozef Nolfplein 1, 2170 Merksem",
    lat: 51.2420818,
    lng: 4.4414241,
    hours: REGIO_WEEK,
  },
  {
    name: "Wilrijk",
    type: "regioloket",
    address: "Bist 1, 2610 Wilrijk",
    lat: 51.1692108,
    lng: 4.3939682,
    hours: REGIO_WEEK,
  },
  {
    name: "Antwerpen-Linkeroever",
    type: "stadsloket",
    address: "Halewijnlaan 86A, 2050 Antwerpen",
    lat: 51.223745,
    lng: 4.377696,
    hours: {
      ma: { start: 8, end: 16 },
      di: null,
      wo: null,
      do: { start: 12, end: 20 },
      vr: null,
      za: null,
      zo: null,
    },
  },
  {
    name: "Berchem",
    type: "stadsloket",
    address: "Grotesteenweg 150, 2600 Berchem",
    lat: 51.195229,
    lng: 4.419664,
    hours: null,
  },
  {
    name: "Berendrecht-Zandvliet-Lillo",
    type: "stadsloket",
    address: "Antwerpsebaan 140-142, 2040 Bezali",
    lat: 51.3439826,
    lng: 4.3213438,
    hours: {
      ma: null,
      di: { start: 8, end: 16 },
      wo: null,
      do: { start: 12, end: 20 },
      vr: null,
      za: null,
      zo: null,
    },
  },
  {
    name: "Borgerhout",
    type: "stadsloket",
    address: "Moorkensplein 1, 2140 Borgerhout",
    lat: 51.2136119,
    lng: 4.4335226,
    hours: {
      ma: null,
      di: null,
      wo: { start: 8, end: 16 },
      do: { start: 12, end: 20 },
      vr: null,
      za: null,
      zo: null,
    },
  },
  {
    name: "Borsbeek",
    type: "stadsloket",
    address: "de Robianostraat 64, 2150 Borsbeek",
    lat: 51.1944963,
    lng: 4.4850024,
    hours: null,
  },
  {
    name: "Ekeren",
    type: "stadsloket",
    address: "Veltwijcklaan 31, 2180 Ekeren",
    lat: 51.2782895,
    lng: 4.4244005,
    hours: {
      ma: { start: 8, end: 16 },
      di: { start: 12, end: 20 },
      wo: { start: 8, end: 16 },
      do: null,
      vr: null,
      za: null,
      zo: null,
    },
  },
  {
    name: "Hoboken",
    type: "stadsloket",
    address: "Marneflaan 9, 2660 Hoboken",
    lat: 51.1707257,
    lng: 4.3517284,
    hours: {
      ma: { start: 8, end: 16 },
      di: null,
      wo: { start: 8, end: 16 },
      do: { start: 12, end: 20 },
      vr: null,
      za: null,
      zo: null,
    },
  },
];

export const DISTRICTS: readonly District[] = [
  { name: "Antwerpen", postal: "2000–2050" },
  { name: "Berchem", postal: "2600" },
  { name: "Berendrecht-Zandvliet-Lillo", postal: "2040" },
  { name: "Borgerhout", postal: "2140" },
  { name: "Borsbeek", postal: "2150" },
  { name: "Deurne", postal: "2100" },
  { name: "Ekeren", postal: "2180" },
  { name: "Hoboken", postal: "2660" },
  { name: "Merksem", postal: "2170" },
  { name: "Wilrijk", postal: "2610" },
];

export const DOCUMENTEN: readonly DocumentPrice[] = [
  { name: "eID", price: "26,30 euro" },
  { name: "eID, spoedprocedure", price: "137,80 euro" },
  { name: "Kids-ID", price: "8,10 euro" },
  { name: "Kids-ID, spoedprocedure", price: "110,60 euro" },
  { name: "Rijbewijs", price: "26,20 euro" },
  { name: "Voorlopig rijbewijs", price: "26,20 euro" },
  { name: "Internationaal rijbewijs", price: "22,20 euro" },
  { name: "Paspoort volwassene", price: "71,20 euro" },
  { name: "Paspoort minderjarige", price: "35 euro" },
  { name: "Reisdocument niet-Belg, volwassene", price: "67,20 euro" },
  { name: "Reisdocument niet-Belg, minderjarige", price: "41 euro" },
  {
    name: "Extra kost 2e verlies binnen 5 jaar",
    price: "25 euro (reispas: 70 euro)",
  },
  {
    name: "Extra kost 3e verlies binnen 5 jaar",
    price: "50 euro (reispas: 140 euro)",
  },
];
