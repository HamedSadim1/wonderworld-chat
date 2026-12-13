import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { API, CHAT, TIMING } from "@/lib/constants";

type ModelOption = { value: string; label: string };

/**
 * Reads the models that Ollama reports. The fallback list from the constants
 * stays in place when the endpoint is unreachable.
 */
export const useModels = () => {
  const [models, setModels] = useState<readonly ModelOption[]>(CHAT.models);
  const [selectedModel, setSelectedModel] = useState<string>(CHAT.defaultModel);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const { data } = await apiClient.get<{ models: string[] }>(
          API.modelsEndpoint,
          { timeout: TIMING.healthCheckTimeout }
        );
        if (
          cancelled ||
          !Array.isArray(data.models) ||
          data.models.length === 0
        ) {
          return;
        }

        const installed = data.models.map((name) => ({
          value: name,
          label: name,
        }));
        setModels(installed);
        setSelectedModel((current) =>
          installed.some((model) => model.value === current)
            ? current
            : installed[0].value
        );
      } catch {
        // Keep the fallback list when the model endpoint is unreachable.
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { models, selectedModel, setSelectedModel };
};
