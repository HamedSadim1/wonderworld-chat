import { useEffect, useState } from "react";
import type { AxiosError } from "axios";
import { apiClient } from "@/lib/api";
import { API, TIMING } from "@/lib/constants";
import type { ConnectionStatus } from "@/types/chat";

type HealthPayload = {
  status?: string;
  model?: string;
  /** The first version of the server used this name. */
  ollama?: string;
};

const modelState = (payload?: HealthPayload) =>
  payload?.model ?? payload?.ollama;

/** Polls the health endpoint so the chat can show a live status. */
export const useConnectionStatus = (): ConnectionStatus => {
  const [status, setStatus] = useState<ConnectionStatus>("checking");

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const check = async () => {
      try {
        const { data } = await apiClient.get<HealthPayload>(
          API.healthEndpoint,
          { timeout: TIMING.healthCheckTimeout }
        );
        if (cancelled) return;

        setStatus(
          data.status === "UP" && modelState(data) === "reachable"
            ? "online"
            : "offline"
        );
      } catch (error) {
        if (cancelled) return;

        const axiosError = error as AxiosError<HealthPayload>;
        setStatus(
          modelState(axiosError.response?.data) === "unreachable"
            ? "model-offline"
            : "offline"
        );
      } finally {
        if (!cancelled) {
          timer = setTimeout(check, TIMING.healthCheckInterval);
        }
      }
    };

    void check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return status;
};
