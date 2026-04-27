import "server-only";

import { type AiArtifactType } from "@prisma/client";

export const AI_DRAFT_SAFETY_INSTRUCTIONS = [
  "AI-generated draft for staff review only.",
  "Requires human review and approval before operational use.",
  "Create bounded operational draft content only.",
  "Do not provide diagnosis, treatment recommendations, prescription language, medical certainty, clinical sign-off, billing advice, collection language, claims, insurance guidance, patient-facing sending, or automatic record updates.",
  "Do not ask for or infer hidden record content, and do not state that external records were reviewed.",
  "Keep the response concise, clearly marked as a draft, and suitable for authorized clinic staff review.",
].join("\n");

const promptTasks = {
  INTERNAL_HANDOFF:
    "Create an internal handoff summary for authorized staff using only the safe context categories.",
  FOLLOW_UP_DRAFT:
    "Create a follow-up draft for staff review using only the safe context categories.",
  VISIT_SUMMARY:
    "Create a visit/workflow summary for staff review using only the safe context categories.",
  NOTE_CLEANUP:
    "Create a Note cleanup draft using only the safe context categories.",
  NEXT_STEP_CHECKLIST:
    "Create a next-step checklist draft using only the safe context categories.",
} as const satisfies Record<AiArtifactType, string>;

export function getAiArtifactTypeLabel(type: AiArtifactType): string {
  switch (type) {
    case "INTERNAL_HANDOFF":
      return "Internal handoff summary";
    case "FOLLOW_UP_DRAFT":
      return "Follow-up draft";
    case "VISIT_SUMMARY":
      return "Visit/workflow summary";
    case "NOTE_CLEANUP":
      return "Note cleanup draft";
    case "NEXT_STEP_CHECKLIST":
      return "Next-step checklist";
  }
}

export function buildAiDraftPrompt(input: {
  artifactType: AiArtifactType;
  contextBlocks: string[];
  purpose?: string;
}): string {
  const purpose = input.purpose?.trim();
  const blocks = input.contextBlocks.length
    ? input.contextBlocks
    : ["Linked context: none"];

  return [
    `Task: ${promptTasks[input.artifactType]}`,
    "Safety label: AI-generated draft for staff review only. Requires human review and approval before operational use.",
    purpose ? `Bounded staff purpose: ${purpose.slice(0, 500)}` : null,
    "Safe context categories:",
    ...blocks.map((block) => `- ${block}`),
    "Output format:",
    "- Start with Draft for staff review.",
    "- Use short sections or bullets.",
    "- Keep uncertainty explicit and avoid clinical authority.",
    "- End with Human review required before use.",
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");
}
