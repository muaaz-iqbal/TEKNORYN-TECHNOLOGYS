// Template rendering only. No SMTP credentials, API calls, mail collection writes, or delivery claims.
import { siteOrigin } from "../site";
export function escapeEmailText(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );
}
export function renderWelcomeEmail(
  displayName: string,
  approvedSiteUrl: string,
) {
  const site = siteOrigin(approvedSiteUrl);
  if (!site) throw new Error("An approved HTTPS site origin is required.");
  const cleanName =
    displayName
      .replace(/[\r\n]/g, " ")
      .trim()
      .slice(0, 80) || "there";
  const name = escapeEmailText(cleanName);
  return {
    subject: "Welcome to TEKNORYN TECHNOLOGIES",
    text: `Hello ${cleanName},\n\nWelcome to TEKNORYN TECHNOLOGIES. Start with a redacted project brief; we will agree a secure sharing method before confidential material.\n\nYour account: ${site}/portal/\n\nHuman-led. AI-assisted. Build Intelligent. Solve Better.`,
    html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Welcome to TEKNORYN</title></head><body style="margin:0;background:#e6eef8;font-family:Arial,Helvetica,sans-serif;color:#101828"><div style="display:none;max-height:0;overflow:hidden">A thoughtful beginning for your next idea.</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:35px 16px"><table role="presentation" width="100%" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden" cellpadding="0" cellspacing="0"><tr><td style="padding:32px;background:#0a1f44"><img src="${site}/brand/wordmark.webp" alt="TEKNORYN TECHNOLOGIES" width="250" style="max-width:100%;height:auto"></td></tr><tr><td style="padding:35px 32px"><p style="color:#007bff;font-size:12px;letter-spacing:2px">YOUR NEXT CHAPTER</p><h1 style="font-size:30px;line-height:1.2;color:#0a1f44">Good to have you here, ${name}.</h1><p style="font-size:16px;line-height:1.8;color:#475467">You bring the idea. We bring a thoughtful approach. Start with the problem you want to solve, the people it affects, and what a useful outcome would look like.</p><p style="margin:30px 0"><a href="${site}/portal/" style="display:inline-block;padding:14px 23px;background:#007bff;color:#ffffff;border-radius:7px;text-decoration:none;font-weight:bold">Visit your account →</a></p><p style="font-size:14px;line-height:1.8;color:#667085">Please avoid sharing confidential documents or credentials until a secure method and any required NDA are agreed. Your account does not guarantee project acceptance.</p></td></tr><tr><td style="padding:24px 32px;border-top:1px solid #e6eef8;color:#667085;font-size:12px;line-height:1.8">TEKNORYN TECHNOLOGIES<br>Human-led. AI-assisted.<br><a href="${site}/policies/privacy/" style="color:#007bff">Privacy information</a></td></tr></table></td></tr></table></body></html>`,
  };
}
