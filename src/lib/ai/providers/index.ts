import "server-only";

import { env } from "@/lib/env";
import type { AIProvider } from "@/lib/ai/providers/ai-provider";
import { demoProvider } from "@/lib/ai/providers/demo.provider";
import { openAIProvider } from "@/lib/ai/providers/openai.provider";

export function getAIProvider(): AIProvider {
  switch (env.AI_PROVIDER) {
    case "openai":
      return openAIProvider;

    case "demo":
    default:
      return demoProvider;
  }
}
