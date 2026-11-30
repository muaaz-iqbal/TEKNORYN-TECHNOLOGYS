import { AuthProvider } from "@/features/account/auth-provider";
import { AiHelp } from "@/features/ai/ai-help";
import { PageHeading } from "@/components/ui";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "AI Help — thoughtful project planning",
  "Written planning guides and an opt-in Firebase AI Logic assistant. General guidance only, with human review and no access to private project data.",
  "/ai-help",
  true,
);
export default function AiHelpPage() {
  return (
    <>
      <PageHeading
        label="AI HELP & PROJECT PLANNING"
        title="Good questions. Better beginnings."
        description="A little clarity before the next big step. Explore practical guides, or ask the optional AI assistant when the live service is enabled."
        art="intelligence"
      />
      <AuthProvider>
        <AiHelp />
      </AuthProvider>
    </>
  );
}
