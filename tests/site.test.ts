import { test } from "node:test";
import assert from "node:assert/strict";
import { siteOrigin, jsonLd, pageMetadata } from "../src/lib/site";
import { services, projects, policies, articles } from "../src/lib/content";
test("canonical origin requires a clean HTTPS origin", () => {
  for (const url of [
    "http://example.com",
    "invalid",
    "https://example.com/path",
    "https://u:p@example.com",
    "https://example.com/?q=x",
  ])
    assert.equal(siteOrigin(url), undefined);
  assert.equal(siteOrigin("https://example.com/"), "https://example.com");
});
test("private pages are always noindex", () =>
  assert.deepEqual(pageMetadata("Portal", "Private", "/portal", true).robots, {
    index: false,
    follow: false,
  }));
test("JSON-LD cannot break out of the script element", () =>
  assert.ok(
    !jsonLd({ name: "</script><script>alert(1)</script>" }).includes("<"),
  ));
test("content slugs are unique and safe, concepts disclose their type", () => {
  for (const items of [services, projects, policies, articles]) {
    assert.equal(new Set(items.map((i) => i.slug)).size, items.length);
    for (const i of items) assert.match(i.slug, /^[a-z0-9-]+$/);
  }
  for (const p of projects) assert.equal(p.type, "Concept project");
});
