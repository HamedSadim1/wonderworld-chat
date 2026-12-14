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
