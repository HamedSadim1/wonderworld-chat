import { z } from "zod";

/**
 * The conversation id travels as `?id=` on every route and sits in the chat
 * body. One schema keeps the rules the same everywhere.
 */
export const conversationIdSchema = z.string().uuid();
