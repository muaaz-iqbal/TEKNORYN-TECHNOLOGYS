"use client";
import { useEffect, useMemo, useState } from "react";
import { ButtonLink, CheckItem } from "./ui";
import {
  countries,
  countryByCode,
  detectCountry,
  discountPercent,
  formatMoney,
  international,
  priceFor,
  priceServices,
  type Country,
} from "@/lib/geo-pricing";

const selectStyle = {
  padding: "9px 14px",
  borderRadius: 10,
  background: "#0a1830",
  color: "#e8f2ff",
  border: "1px solid rgba(120,180,255,.35)",
  fontSize: 14,
} as const;

export function GeoPricing() {
  const [country, setCountry] = useState<Country>(international);
  const [detected, setDetected] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const languages = navigator.languages?.length
          ? Array.from(navigator.languages)
          : navigator.language
            ? [navigator.language]
            : [];
        setCountry(detectCountry(timeZone, languages));
      } catch {
        setCountry(international);
      }
      setDetected(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const rows = useMemo(
    () =>
      priceServices.map((service) => ({
        service,
        ...priceFor(service, country),
      })),
    [country],
  );

  return (
    <section className="panel geo-pricing" style={{ marginTop: 34 }}>
      <div className="eyebrow">REGION-AWARE LAUNCH PRICING</div>
      <h2>Honest starting prices — in your region and currency.</h2>
      <p>
        {country.greeting} Launch prices below are shown for{" "}
        <strong>
          {country.flag} {country.name}
        </strong>{" "}
        ({country.languages} spoken there). Every first project includes a{" "}
        <strong>{discountPercent}% new-client discount</strong> — the
        crossed-out value is the normal rate. {country.discountLine}
      </p>
      {detected && (
        <p style={{ fontSize: 13, opacity: 0.85 }}>
          Detected from your browser language and timezone. This website never
          looks up or stores your IP address — pick another region below if you
          prefer.
        </p>
      )}
      <div style={{ margin: "18px 0" }}>
        <label
          htmlFor="geo-country"
          style={{ fontWeight: 600, marginRight: 10, fontSize: 14 }}
        >
          Region / currency:
        </label>
        <select
          id="geo-country"
          value={country.code}
          onChange={(e) => {
            const next = countryByCode(e.target.value);
            if (next) setCountry(next);
          }}
          style={selectStyle}
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.name} — {c.currency}
            </option>
          ))}
          <option value="INT">🌍 International — USD</option>
        </select>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}
        >
          <thead>
            <tr>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px",
                  fontSize: 12,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  opacity: 0.7,
                }}
              >
                What you may need
              </th>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px",
                  fontSize: 12,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  opacity: 0.7,
                }}
              >
                Starting price
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ service, base, final }) => (
              <tr
                key={service.id}
                style={{ borderTop: "1px solid rgba(140,190,255,.15)" }}
              >
                <td style={{ padding: "10px 8px" }}>
                  {service.label}
                  {service.recurring && (
                    <span style={{ opacity: 0.7 }}> · per month</span>
                  )}
                </td>
                <td style={{ padding: "10px 8px", whiteSpace: "nowrap" }}>
                  <strong style={{ fontSize: 15 }}>
                    {formatMoney(final, country)}
                  </strong>{" "}
                  {base !== final && (
                    <s style={{ opacity: 0.55, fontSize: 12 }}>
                      {formatMoney(base, country)}
                    </s>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="check-list" style={{ marginTop: 16 }}>
        <CheckItem>
          Free .com domain + first-year hosting with every website or store
          launch; a free .web.app subdomain is available for simple starts
        </CheckItem>
        <CheckItem>
          Launch starting points only — the final written quote fixes scope,
          currency, revisions and renewal costs before work begins
        </CheckItem>
        <CheckItem>
          Crossed-out value is the normal rate; the {discountPercent}% discount
          applies once, to your first project
        </CheckItem>
      </ul>
      <p style={{ fontSize: 12, opacity: 0.75, marginTop: 12 }}>
        Currency amounts are approximations at December 2026 reference rates,
        shown for planning convenience. The agreed quote currency always
        governs.
      </p>
      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          marginTop: 18,
        }}
      >
        <ButtonLink href="/assistant">Plan it with the assistant</ButtonLink>
        <ButtonLink href="/start-project">Request a written quote</ButtonLink>
      </div>
    </section>
  );
}
