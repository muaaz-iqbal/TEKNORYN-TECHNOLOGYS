import { test } from "node:test";
import assert from "node:assert/strict";
import {
  countries,
  countryByCode,
  detectCountry,
  discountPercent,
  formatMoney,
  international,
  priceFor,
  priceServices,
} from "../src/lib/geo-pricing";

test("country data is complete and unique", () => {
  assert.equal(new Set(countries.map((c) => c.code)).size, countries.length);
  for (const c of countries) {
    assert.ok(c.name && c.currency && c.rate > 0);
    assert.ok(c.multiplier > 0 && c.round > 0);
    assert.ok(c.languages.length > 0 && c.greeting.length > 0);
    assert.ok(Array.isArray(c.langTags) && c.langTags.length > 0);
    assert.ok(Array.isArray(c.timezones) && c.timezones.length > 0);
    assert.ok(
      !/ip[- ]?(lookup|address|track)|geoip|ip2country/i.test(
        JSON.stringify(c),
      ),
      "no IP-based claims",
    );
  }
});

test("detection matches timezone and language tags, else falls back to international", () => {
  assert.equal(detectCountry("Asia/Karachi", ["en-US"]).code, "PK");
  assert.equal(detectCountry("Asia/Dhaka", []).code, "BD");
  assert.equal(detectCountry("Europe/Berlin", ["de-DE", "en"]).code, "DE");
  assert.equal(detectCountry("America/Toronto", ["fr-CA"]).code, "CA");
  assert.equal(detectCountry(undefined, ["ur-PK"]).code, "PK");
  assert.equal(detectCountry("Nowhere/City", ["xx-YY"]).code, "INT");
  assert.equal(detectCountry(), international);
});

test("prices apply the regional multiplier and round to a local step", () => {
  const starter = priceServices.find((s) => s.id === "starter-website")!;
  const pk = countryByCode("PK")!;
  const { base, final } = priceFor(starter, pk);
  assert.equal(base, 15000);
  assert.equal(final, 13500);
  const us = priceFor(starter, countryByCode("US")!);
  assert.equal(us.base, 150);
  assert.equal(us.final, 135);
  const noDiscount = priceFor(starter, pk, false);
  assert.equal(noDiscount.final, 15000);
});

test("every service produces a positive, discount-correct price in every region", () => {
  for (const service of priceServices) {
    for (const country of countries) {
      const { base, final } = priceFor(service, country);
      assert.ok(base > 0 && final > 0);
      assert.ok(final <= base);
      assert.equal(
        final,
        Math.max(
          country.round,
          Math.round((base * (100 - discountPercent)) / 100 / country.round) *
            country.round,
        ),
      );
    }
  }
});

test("money formatting stays numeric and currency-labeled", () => {
  const pk = countryByCode("PK")!;
  assert.match(formatMoney(22500, pk), /PKR/);
  assert.match(formatMoney(225, international), /USD/);
});
