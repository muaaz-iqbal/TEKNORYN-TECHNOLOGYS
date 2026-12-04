/** Original AI-generated decorative artwork. Never client work, a team or a real office. */
export const banners = [
  {
    id: "web",
    title: "A sharper digital presence.",
    label: "WEB EXPERIENCES",
    description: "Purposeful websites that make the next step feel natural.",
    href: "/services/website-development/",
  },
  {
    id: "apps",
    title: "Small screens. Big possibilities.",
    label: "APPS & PLATFORMS",
    description: "Useful product journeys, thoughtfully connected.",
    href: "/services/mobile-applications/",
  },
  {
    id: "intelligence",
    title: "Intelligence, with intention.",
    label: "AI-ASSISTED SOLUTIONS",
    description: "Clear boundaries. Human judgement. Practical possibilities.",
    href: "/services/ai-automation/",
  },
  {
    id: "automation",
    title: "Less friction. More focus.",
    label: "WORKFLOW AUTOMATION",
    description: "Connect the right steps, not just more tools.",
    href: "/services/ai-automation/",
  },
  {
    id: "commerce",
    title: "A considered way to sell.",
    label: "DIGITAL COMMERCE",
    description: "Clear product journeys, from discovery to checkout.",
    href: "/services/e-commerce/",
  },
  {
    id: "systems",
    title: "Built to fit your business.",
    label: "CUSTOM SOFTWARE",
    description: "Make complex operations feel a little more straightforward.",
    href: "/services/custom-software/",
  },
  {
    id: "conversation",
    title: "A better conversation starts here.",
    label: "CONVERSATIONAL EXPERIENCES",
    description: "Helpful interactions with clear handover to a person.",
    href: "/services/chatbots/",
  },
  {
    id: "design",
    title: "Clarity, by design.",
    label: "DESIGN & EXPERIENCE",
    description: "Interfaces that balance purpose, detail and delight.",
    href: "/services/ui-ux-redesign/",
  },
  {
    id: "data",
    title: "Make the important things clearer.",
    label: "DASHBOARDS & INSIGHTS",
    description: "Thoughtful views of the information your team needs.",
    href: "/services/dashboards/",
  },
  {
    id: "cloud",
    title: "Connected, thoughtfully.",
    label: "API INTEGRATION",
    description: "Bring approved systems together with care.",
    href: "/services/api-integrations/",
  },
] as const;
export type BannerId = (typeof banners)[number]["id"];
const serviceArt: Record<string, BannerId> = {
  "website-development": "web",
  "web-applications": "systems",
  "mobile-applications": "apps",
  "ai-automation": "intelligence",
  "aurion-local-ai": "intelligence",
  "custom-software": "systems",
  "e-commerce": "commerce",
  chatbots: "conversation",
  dashboards: "data",
  automation: "automation",
  "api-integrations": "cloud",
  "cloud-devops-engineering": "cloud",
  "streaming-media-systems": "apps",
  "saas-mvp": "apps",
  "ui-ux-redesign": "design",
  "bug-fixing": "systems",
  "technical-consultation": "cloud",
};
export function serviceBanner(slug: string): BannerId {
  return serviceArt[slug] || "web";
}
export const pageBanners: Record<string, BannerId> = {
  services: "systems",
  work: "design",
  "how-we-work": "automation",
  about: "cloud",
  pricing: "commerce",
  contact: "conversation",
  insights: "data",
  faq: "intelligence",
};
