export const aiLimits = {
  input: 1200,
  outputTokens: 512,
  historyMessages: 6,
  messageOutput: 4000,
  attempts: 6,
  cooldownMs: 10000,
  timeoutMs: 30000,
} as const;
export const AI_MODEL_PATTERN = /^gemini-[a-z0-9][a-z0-9.-]{2,70}$/;
export const AI_MODEL_FORBIDDEN =
  /live|image|audio|tts|vision|preview|experimental|latest/;
/** Per-provider model patterns for the admin catalog. */
export const AI_MODEL_PATTERNS: Record<string, RegExp> = {
  "firebase-ai": /^gemini-[a-z0-9][a-z0-9.-]{2,70}$/,
  "gemini-key": /^gemini-[a-z0-9][a-z0-9.-]{2,70}$/,
  anthropic: /^claude-[a-z0-9][a-z0-9.-]{1,60}$/,
  openai: /^gpt-[a-z0-9][a-z0-9.-]{0,40}$/,
};
export type AiMessage = { role: "user" | "model"; text: string };
export type AiConfiguration = {
  enabled: boolean;
  model: string;
  appCheckSiteKey: string;
  webConfigured: boolean;
};
export function aiReadiness(config: AiConfiguration): string | null {
  if (!config.enabled)
    return "Live AI is off for this build. The planning guides below work without sending a prompt to an AI provider.";
  if (!config.webConfigured)
    return "Live AI needs the approved Firebase web configuration.";
  if (!config.appCheckSiteKey.trim())
    return "Live AI requires App Check setup and owner-reviewed enforcement.";
  if (
    !AI_MODEL_PATTERN.test(config.model) ||
    AI_MODEL_FORBIDDEN.test(config.model)
  )
    return "The owner must select an explicit supported, stable text Gemini model before live AI is available.";
  return null;
}
export function validateAiPrompt(value: string): string {
  const prompt = value.trim();
  if (!prompt || prompt.length > aiLimits.input)
    throw new Error("Write a question between 1 and 1,200 characters.");
  if (
    /-----BEGIN[\s\S]{0,50}PRIVATE KEY|\bhf_[a-zA-Z0-9]{15,}|\bAIza[a-zA-Z0-9_-]{20,}|\b(?:password|api[_ -]?key|secret|token)\s*[:=]\s*\S{8,}/i.test(
      prompt,
    )
  )
    throw new Error(
      "This looks like it may contain a credential. Remove secrets before asking. This check cannot detect every sensitive value.",
    );
  return prompt;
}
export function safeAiHistory(history: AiMessage[]): AiMessage[] {
  // Only complete user/model pairs created in this tab. No external context, function/tool parts or private records.
  const recent = history.slice(-aiLimits.historyMessages);
  if (recent.length % 2 !== 0)
    throw new Error("Start a new conversation before trying again.");
  return recent.map((message, index) => {
    if (
      message.role !== (index % 2 === 0 ? "user" : "model") ||
      !message.text.trim() ||
      message.text.length >
        (message.role === "user" ? aiLimits.input : aiLimits.messageOutput)
    )
      throw new Error("Start a new conversation before trying again.");
    return { role: message.role, text: message.text };
  });
}
export function aiBudgetError(
  attempts: number,
  lastAttempt: number,
  now: number,
): string | null {
  if (attempts >= aiLimits.attempts)
    return "This tab has reached its six-attempt limit. Contact a person for further help. This is a browser safeguard, not a provider spending cap.";
  if (attempts > 0 && now - lastAttempt < aiLimits.cooldownMs)
    return "Please wait ten seconds between AI requests.";
  return null;
}
export function aiErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";
  if (/quota|resource-exhausted|429/.test(code))
    return "The AI provider quota is unavailable. No automatic retry was made. Please contact a person.";
  if (/blocked|response|safety/.test(code))
    return "The provider did not return a usable answer. Rephrase without sensitive details, or ask a person.";
  if (/fetch|network|timeout/.test(code))
    return "The AI request could not be completed. The provider may already have processed it; no automatic retry was made.";
  return "No AI answer was confirmed. Check your connection or contact a person. No automatic retry was made.";
}
export const planningGuides = [
  {
    title: "Plan a first website",
    prompt: "Help me outline a small first website for a service business.",
    steps: [
      "Choose one primary action: an enquiry, booking or purchase.",
      "List the essential pages and approved text/images you already have.",
      "Agree mobile, accessibility, contact, privacy and handover requirements.",
    ],
    href: "/services/website-development/",
  },
  {
    title: "Explore useful AI",
    prompt:
      "Which small, low-risk workflow could be a sensible starting point for AI assistance?",
    steps: [
      "Start with a repeated task and a result a person can check.",
      "Use public or synthetic examples, not private client documents.",
      "Keep spending, external messages and consequential actions behind human approval.",
    ],
    href: "/services/ai-automation/",
  },
  {
    title: "Keep the scope manageable",
    prompt:
      "How can I reduce an ambitious app idea to a focused first release?",
    steps: [
      "Name the one user problem the first release must solve.",
      "Separate must-haves from optional features and integrations.",
      "Ask for a written PKR or USD proposal; no fixed rate is implied.",
    ],
    href: "/pricing/",
  },
] as const;
