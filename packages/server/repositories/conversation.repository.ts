import { LRUCache } from "lru-cache";
import { config } from "../config.js";
import { ensureSchema, getPool, isDatabaseEnabled } from "../db/client.js";

export type ConversationMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export interface ConversationRepository {
  getMessages(conversationId: string): Promise<ConversationMessage[]>;
  setMessages(
    conversationId: string,
    messages: ConversationMessage[],
    userId?: string | null
  ): Promise<void>;
  reset(conversationId: string): Promise<void>;
}

const trim = (messages: ConversationMessage[]): ConversationMessage[] =>
  messages.slice(-config.chat.maxStoredMessages);

/** Used when no database URL is set, for example during a quick local run. */
class InMemoryConversationRepository implements ConversationRepository {
  private conversations = new LRUCache<string, ConversationMessage[]>({
    max: config.chat.maxConversations,
  });

  async getMessages(conversationId: string): Promise<ConversationMessage[]> {
    return this.conversations.get(conversationId) ?? [];
  }

  async setMessages(
    conversationId: string,
    messages: ConversationMessage[]
  ): Promise<void> {
    this.conversations.set(conversationId, trim(messages));
  }

  async reset(conversationId: string): Promise<void> {
    this.conversations.delete(conversationId);
  }
}

/**
 * Conversations in Neon Postgres, so the history survives a cold start and a
 * second instance. One row per conversation, one row per message.
 */
class PostgresConversationRepository implements ConversationRepository {
  async getMessages(conversationId: string): Promise<ConversationMessage[]> {
    await ensureSchema();
    const result = await getPool().query<{
      role: ConversationMessage["role"];
      content: string;
    }>(
      `SELECT role, content FROM (
         SELECT role, content, id FROM messages
         WHERE conversation_id = $1
         ORDER BY id DESC
         LIMIT $2
       ) AS recent
       ORDER BY id ASC`,
      [conversationId, config.chat.maxStoredMessages]
    );
    return result.rows;
  }

  async setMessages(
    conversationId: string,
    messages: ConversationMessage[],
    userId?: string | null
  ): Promise<void> {
    await ensureSchema();
    const kept = trim(messages);
    const client = await getPool().connect();

    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO conversations (id, user_id)
         VALUES ($1, $2)
         ON CONFLICT (id) DO UPDATE
           SET user_id = COALESCE(EXCLUDED.user_id, conversations.user_id),
               updated_at = now()`,
        [conversationId, userId ?? null]
      );
      await client.query("DELETE FROM messages WHERE conversation_id = $1", [
        conversationId,
      ]);

      // One statement for the whole transcript. A loop cost one round trip
      // per message, up to fifty per answer.
      if (kept.length > 0) {
        await client.query(
          `INSERT INTO messages (conversation_id, role, content)
           SELECT $1, rows.role, rows.content
           FROM unnest($2::text[], $3::text[]) AS rows(role, content)`,
          [
            conversationId,
            kept.map((message) => message.role),
            kept.map((message) => message.content),
          ]
        );
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async reset(conversationId: string): Promise<void> {
    await ensureSchema();
    await getPool().query("DELETE FROM conversations WHERE id = $1", [
      conversationId,
    ]);
  }
}

export const conversationRepository: ConversationRepository =
  isDatabaseEnabled()
    ? new PostgresConversationRepository()
    : new InMemoryConversationRepository();

export const conversationStorage = isDatabaseEnabled() ? "postgres" : "memory";
