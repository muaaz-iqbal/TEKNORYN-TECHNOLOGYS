import { AccountApp } from "@/features/account/account-app";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Admin Access",
  "Restricted account access. Verified server-issued admin claims are required; private enquiries and conversations are protected by Firestore rules.",
  "/admin",
  true,
);
export default function Admin() {
  return <AccountApp admin />;
}
