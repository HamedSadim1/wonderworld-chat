import {
  API_ROUTES,
  DEFAULT_MODEL,
  PROMPT_LIMITS,
  QUESTIONS,
} from "../../../shared/index.ts";

export const SITE = {
  name: "Stad Antwerpen",
  botName: "Stadsassistent",
  author: "Hamed Sadim",
  portfolioUrl: "https://hamedsadim-portfolio.vercel.app",
  githubUrl: "https://github.com/HamedSadim1",
} as const;

export const CITY = {
  website: "https://www.antwerpen.be",
  phone: "03 22 11 333",
  phoneHref: "tel:+3232211333",
  phoneHours: "ma–vr 9 tot 17",
  email: "info@antwerpen.be",
  lokettenUrl: "https://www.antwerpen.be/loketten",
  pricesUrl: "https://www.antwerpen.be/info/prijzen-attesten-en-documenten",
  productsUrl: "https://www.antwerpen.be/producten",
  meldingenUrl: "https://meldingen.antwerpen.be/",
  loketten: [
    {
      name: "Antwerpen-Harmonie",
      type: "regioloket",
      address: "Harmoniepark 1, 2018 Antwerpen",
      lat: 51.202156,
      lng: 4.4112534,
      hours: "ma 9–15 · di 12–20 · wo 8–17 · do 12–20 · vr 8–14 · za 8–12",
    },
    {
      name: "Deurne",
      type: "regioloket",
      address: "Maurice Dequeeckerplein 1, 2100 Deurne",
      lat: 51.2187944,
      lng: 4.4598779,
      hours: "ma 9–15 · di 12–20 · wo 8–17 · do 12–20 · vr 8–14 · za 8–12",
    },
    {
      name: "Merksem",
      type: "regioloket",
      address: "Burgemeester Jozef Nolfplein 1, 2170 Merksem",
      lat: 51.2420818,
      lng: 4.4414241,
      hours: "ma 9–15 · di 12–20 · wo 8–17 · do 12–20 · vr 8–14 · za 8–12",
    },
    {
      name: "Wilrijk",
      type: "regioloket",
      address: "Bist 1, 2610 Wilrijk",
      lat: 51.1692108,
      lng: 4.3939682,
      hours: "ma 9–15 · di 12–20 · wo 8–17 · do 12–20 · vr 8–14 · za 8–12",
    },
    {
      name: "Antwerpen-Linkeroever",
      type: "stadsloket",
      address: "Halewijnlaan 86A, 2050 Antwerpen",
      lat: 51.223745,
      lng: 4.377696,
      hours: "ma 8–16 · do 12–20 · andere dagen gesloten",
    },
    {
      name: "Berchem",
      type: "stadsloket",
      address: "Grotesteenweg 150, 2600 Berchem",
      lat: 51.195229,
      lng: 4.419664,
      hours: "uren niet beschikbaar",
    },
    {
      name: "Berendrecht-Zandvliet-Lillo",
      type: "stadsloket",
      address: "Antwerpsebaan 140-142, 2040 Bezali",
      lat: 51.3439826,
      lng: 4.3213438,
      hours: "di 8–16 · do 12–20 · andere dagen gesloten",
    },
    {
      name: "Borgerhout",
      type: "stadsloket",
      address: "Moorkensplein 1, 2140 Borgerhout",
      lat: 51.2136119,
      lng: 4.4335226,
      hours: "wo 8–16 · do 12–20 · andere dagen gesloten",
    },
    {
      name: "Borsbeek",
      type: "stadsloket",
      address: "de Robianostraat 64, 2150 Borsbeek",
      lat: 51.1944963,
      lng: 4.4850024,
      hours: "uren niet beschikbaar",
    },
    {
      name: "Ekeren",
      type: "stadsloket",
      address: "Veltwijcklaan 31, 2180 Ekeren",
      lat: 51.2782895,
      lng: 4.4244005,
      hours: "ma 8–16 · di 12–20 · wo 8–16 · andere dagen gesloten",
    },
    {
      name: "Hoboken",
      type: "stadsloket",
      address: "Marneflaan 9, 2660 Hoboken",
      lat: 51.1707257,
      lng: 4.3517284,
      hours: "ma 8–16 · wo 8–16 · do 12–20 · andere dagen gesloten",
    },
  ],
  documents: [
    { name: "eID (identiteitskaart)", price: "26,30 euro" },
    { name: "eID, spoedprocedure", price: "137,80 euro" },
    { name: "Kids-ID", price: "8,10 euro" },
    { name: "Kids-ID, spoedprocedure", price: "110,60 euro" },
    { name: "Rijbewijs categorie B", price: "26,20 euro" },
    { name: "Voorlopig rijbewijs", price: "26,20 euro" },
    { name: "Internationaal rijbewijs", price: "22,20 euro" },
    { name: "Paspoort volwassene", price: "71,20 euro" },
    { name: "Paspoort minderjarige", price: "35 euro" },
  ],
  districts: [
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
  ],
  links: [
    {
      label: "Identiteitskaart",
      href: "https://www.antwerpen.be/product/identiteitskaart-aanvragen-en-afhalen",
    },
    {
      label: "Adres wijzigen",
      href: "https://www.antwerpen.be/product/adreswijziging-melden",
    },
    {
      label: "Afval en containers",
      href: "https://www.antwerpen.be/product/afvalophaling-container",
    },
    {
      label: "Melding maken",
      href: "https://meldingen.antwerpen.be/",
    },
  ],
} as const;

export const API = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, ""),
  healthEndpoint: API_ROUTES.health,
  chatEndpoint: API_ROUTES.chat,
  modelsEndpoint: API_ROUTES.models,
  sessionEndpoint: API_ROUTES.authSession,
  historyEndpoint: API_ROUTES.history,
  exportEndpoint: API_ROUTES.export,
  liveEndpoint: API_ROUTES.live,
} as const;

export const CHAT = {
  minLength: PROMPT_LIMITS.min,
  maxLength: PROMPT_LIMITS.max,
  suggestedPrompts: QUESTIONS.filter((question) => question.inChat).map(
    (question) => question.text
  ),
  defaultModel: DEFAULT_MODEL,
} as const;

/** The three questions that also sit as a chip under the hero. */
export const QUICK_QUESTIONS = QUESTIONS.flatMap((question) =>
  question.quickLabel
    ? [{ label: question.quickLabel, prompt: question.text }]
    : []
);

/** Every question on the landing page, in reading order. */
export const LANDING_QUESTIONS = QUESTIONS.map((question) => question.text);

export const TIMING = {
  healthCheckTimeout: 5000,
  healthCheckInterval: 30000,
  copiedFeedbackDuration: 2000,
  textareaMaxHeight: 160,
  characterWarningThreshold: 0.9,
} as const;

export const APP = {
  locale: "nl-BE",
} as const;

export const AUDIO = {
  popVolume: 0.2,
  notificationVolume: 0.2,
} as const;
