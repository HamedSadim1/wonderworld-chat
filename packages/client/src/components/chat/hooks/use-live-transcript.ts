import { useEffect, useRef, useState } from "react";
import {
  createRealtimeClient,
  type SealedLiveQuery,
} from "@neon/realtime/client";
import { API } from "@/lib/constants";

export type LiveRow = {
  id: string;
  role: string;
  content: string;
  created_at: string;
};

type LiveTranscriptOptions = {
  conversationId: string;
  /** Start once the transcript has something in it. */
  active: boolean;
  onRows: (rows: LiveRow[]) => void;
};

/**
 * Subscribe to the stored transcript of this conversation through Neon
 * Realtime. The server seals the query, so the browser cannot change the SQL.
 * A second tab on the same conversation shows a new answer without a reload.
 */
export const useLiveTranscript = ({
  conversationId,
  active,
  onRows,
}: LiveTranscriptOptions): boolean => {
  const [isLive, setIsLive] = useState(false);
  const rowsHandler = useRef(onRows);

  useEffect(() => {
    rowsHandler.current = onRows;
  }, [onRows]);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let client: ReturnType<typeof createRealtimeClient> | null = null;
    let unsubscribe: (() => void) | null = null;

    const connect = async () => {
      const response = await fetch(
        `${API.baseUrl}${API.liveEndpoint}?id=${conversationId}`,
        { method: "POST" }
      );
      if (!response.ok) return;

      const { url, query } = (await response.json()) as {
        url: string;
        query: SealedLiveQuery<LiveRow>;
      };
      if (cancelled) return;

      const realtimeClient = createRealtimeClient({ url });
      client = realtimeClient;
      const subscription = realtimeClient.subscribe<LiveRow>(query);
      unsubscribe = () => subscription.unsubscribe();

      subscription.onChange((snapshot) => {
        if (snapshot.data) rowsHandler.current([...snapshot.data]);
      });
      setIsLive(true);
    };

    void connect().catch((error: unknown) => {
      console.error("Live transcript failed to start", error);
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
      client?.close();
      setIsLive(false);
    };
  }, [active, conversationId]);

  return isLive;
};
