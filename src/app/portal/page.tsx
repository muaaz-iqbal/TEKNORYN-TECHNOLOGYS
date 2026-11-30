import { AccountApp } from "@/features/account/account-app";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Client Portal",
  "Secure Firebase account access, verification, and account settings. View submitted enquiries and their private conversations.",
  "/portal",
  true,
);
export default function Portal() {
  return <AccountApp />;
}
