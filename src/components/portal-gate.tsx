import {
  LockKeyhole,
  FolderKanban,
  MessageSquare,
  FileText,
  ShieldCheck,
  Info,
} from "lucide-react";
import { ButtonLink } from "./ui";

export function PortalGate({ admin = false }: { admin?: boolean }) {
  return (
    <div className="container page-content">
      <div className="panel gate-panel">
        <div className="gate-icon">
          {admin ? <ShieldCheck size={28} /> : <LockKeyhole size={28} />}
        </div>
        <h1 style={{ fontSize: 30 }}>
          {admin
            ? "Admin access is not configured."
            : "Your client workspace is on its way."}
        </h1>
        <p style={{ marginTop: 18 }}>
          {admin
            ? "No administrator session is active. Firebase Authentication, verified server-issued roles, and protected backend operations must be configured before this panel can be enabled."
            : "Account sign-in and private project services are not configured yet. This page does not sign you in, create an account, or display example private data."}
        </p>
        <div className="gate-features">
          <span>
            <FolderKanban size={17} />
            Project milestones and delivery updates
          </span>
          <span>
            <MessageSquare size={17} />
            Private project conversations
          </span>
          <span>
            <FileText size={17} />
            Proposals, files, and invoice status
          </span>
        </div>
        <div className="notice">
          <Info size={18} />
          <p>
            {admin
              ? "Roles will be assigned only through a trusted server-side custom-claims process. A client-editable role field will never grant admin access."
              : "There is no active login form to submit credentials to. Please do not send passwords or private attachments through the project brief."}
          </p>
        </div>
        <ButtonLink href={admin ? "/" : "/start-project/"}>
          {admin ? "Back to website" : "Prepare a project brief"}
        </ButtonLink>
      </div>
    </div>
  );
}
