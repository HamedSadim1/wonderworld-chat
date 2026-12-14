import { AsyncLocalStorage } from "async_hooks";
import path from "path";
import pino from "pino";
import { config } from "../config.js";

const isPrettyEnabled =
  config.nodeEnv === "development" || config.logging.pretty;

const correlationIdStorage = new AsyncLocalStorage<string>();

const logFilePath = path.join(
  process.cwd(),
  "logs",
  `server-${process.pid}.log`
);

// Vercel keeps a read-only file system and a short-lived process, so the log
// goes to stdout there and no file transport is started.
const isServerless = Boolean(process.env.VERCEL);

const transport = isServerless
  ? null
  : pino.transport({
      targets: [
        {
          target: "pino-pretty",
          level: config.logging.level,
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
        {
          target: "pino/file",
          level: config.logging.level,
          options: {
            destination: logFilePath,
            mkdir: true,
          },
        },
      ],
    });

const stream = isServerless
  ? null
  : isPrettyEnabled
    ? transport
    : pino.transport({
        target: "pino/file",
        options: { destination: logFilePath, mkdir: true },
      });

export const logger = pino(
  {
    level: config.logging.level,
    mixin: () => {
      const correlationId = correlationIdStorage.getStore();
      return correlationId ? { correlationId } : {};
    },
  },
  stream ?? undefined
);

export const runWithCorrelationId = <T>(
  correlationId: string,
  fn: () => T
): T => {
  return correlationIdStorage.run(correlationId, fn);
};
