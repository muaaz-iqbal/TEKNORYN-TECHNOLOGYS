import { AuthProvider } from "@/features/account/auth-provider";
import { Suspense } from "react";
import { PageHeading } from "@/components/ui";
import { IntakeForm } from "@/components/intake-form";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Start a Project — Brief Builder",
  "Prepare a project brief and submit it securely with a verified account. Follow up in your private enquiry conversation.",
  "/start-project",
  true,
);
export default function StartProject() {
  return (
    <>
      <PageHeading
        label="LET’S MAKE SOMETHING USEFUL"
        title="It starts with your idea."
        description="A few thoughtful questions to turn a rough idea into a useful brief. No technical jargon required."
      />
      <div className="container page-content">
        <Suspense
          fallback={
            <div className="panel" role="status">
              Loading the local brief builder…
            </div>
          }
        >
          <AuthProvider>
            <IntakeForm />
          </AuthProvider>
        </Suspense>
      </div>
    </>
  );
}
