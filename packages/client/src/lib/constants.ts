import {
  API_ROUTES,
  CONTACT,
  DEFAULT_MODEL,
  DISTRICTS,
  DOCUMENTEN,
  LOCALE,
  LOKETTEN,
  PROMPT_LIMITS,
  QUESTIONS,
} from "@shared";

export const SITE = {
  name: "Stad Antwerpen",
  botName: "Stadsassistent",
  author: "Hamed Sadim",
  portfolioUrl: "https://hamedsadim-portfolio.vercel.app",
  githubUrl: "https://github.com/HamedSadim1",
} as const;

/** The city facts live in `packages/shared`; this only groups them for the UI. */
export const CITY = {
  ...CONTACT,
  loketten: LOKETTEN,
  documents: DOCUMENTEN,
  districts: DISTRICTS,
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
  characterWarningThreshold: 0.8,
} as const;

export const APP = {
  locale: LOCALE,
} as const;

export const AUDIO = {
  popVolume: 0.2,
  notificationVolume: 0.2,
} as const;
