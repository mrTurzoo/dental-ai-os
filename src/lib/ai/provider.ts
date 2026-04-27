import "server-only";

import { type AiArtifactType } from "@prisma/client";

import { getAiArtifactTypeLabel } from "@/lib/ai/prompt-templates";

export type AiDraftProviderResult = {
  outputText: string;
  providerMode: "mock" | "openai";
  requestId: string;
};

type GenerateAiDraftInput = {
  instructions: string;
  prompt: string;
  artifactType: AiArtifactType;
};

type ResponsesApiOutputText = {
  type?: unknown;
  text?: unknown;
};

type ResponsesApiMessage = {
  type?: unknown;
  content?: unknown;
};

type ResponsesApiBody = {
  id?: unknown;
  output_text?: unknown;
  output?: unknown;
};

const safeProviderErrorMessage =
  "AI draft could not be generated. No unsafe prompt or provider payload was stored.";

function getConfiguredModel() {
  const configuredModel = process.env.OPENAI_MODEL?.trim();

  return configuredModel && configuredModel.length > 0
    ? configuredModel
    : "gpt-5-mini";
}

function syntheticDraftText(artifactType: AiArtifactType) {
  const label = getAiArtifactTypeLabel(artifactType);

  return [
    "Draft for staff review.",
    "",
    `${label} generated from bounded demo clinic context.`,
    "",
    "- Confirm the linked clinic context before use.",
    "- Edit this draft for operational accuracy.",
    "- Do not treat this draft as clinical authority.",
    "",
    "Human review required before use.",
  ].join("\n");
}

function readOutputText(body: ResponsesApiBody) {
  if (typeof body.output_text === "string" && body.output_text.trim()) {
    return body.output_text.trim();
  }

  if (!Array.isArray(body.output)) {
    return "";
  }

  const textParts: string[] = [];

  for (const item of body.output as ResponsesApiMessage[]) {
    if (!item || !Array.isArray(item.content)) {
      continue;
    }

    for (const content of item.content as ResponsesApiOutputText[]) {
      if (
        content &&
        content.type === "output_text" &&
        typeof content.text === "string" &&
        content.text.trim()
      ) {
        textParts.push(content.text.trim());
      }
    }
  }

  return textParts.join("\n\n").trim();
}

export async function generateAiDraft(
  input: GenerateAiDraftInput,
): Promise<AiDraftProviderResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    return {
      outputText: syntheticDraftText(input.artifactType),
      providerMode: "mock",
      requestId: `mock-${input.artifactType.toLowerCase()}`,
    };
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: getConfiguredModel(),
      instructions: input.instructions,
      input: input.prompt,
      max_output_tokens: 800,
      store: false,
    }),
  }).catch(() => {
    throw new Error(safeProviderErrorMessage);
  });

  if (!response.ok) {
    throw new Error(safeProviderErrorMessage);
  }

  const body = (await response.json().catch(() => {
    throw new Error(safeProviderErrorMessage);
  })) as ResponsesApiBody;
  const outputText = readOutputText(body);

  if (!outputText) {
    throw new Error(safeProviderErrorMessage);
  }

  const requestId =
    response.headers.get("x-request-id") ??
    (typeof body.id === "string" ? body.id : "openai-response");

  return {
    outputText,
    providerMode: "openai",
    requestId,
  };
}
