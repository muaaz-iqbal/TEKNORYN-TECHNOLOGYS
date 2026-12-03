import { publicSitemapUrls } from "../src/lib/sitemap";
import { test } from "node:test";
import assert from "node:assert/strict";
import { siteOrigin, jsonLd, pageMetadata } from "../src/lib/site";
import {
  services,
  projects,
  policies,
  articles,
  aiModels,
  deals,
} from "../src/lib/content";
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

test("AI model catalog and deals have safe slugs and honest scope", () => {
  for (const m of aiModels) {
    assert.match(m.slug, /^[a-z0-9-]+$/);
    assert.ok(m.family.length > 0);
    assert.ok(m.blurb.length > 0);
  }
  for (const d of deals) {
    assert.match(d.slug, /^[a-z0-9-]+$/);
    assert.ok(d.title.length > 0);
    assert.ok(d.description.length > 0);
  }
});

test("sitemap includes public catalogue and excludes all private workflow routes", () => {
  assert.deepEqual(publicSitemapUrls(undefined), []);
  const urls = publicSitemapUrls("https://teknoryn.web.app").map(
    (item) => item.url,
  );
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(
    urls.includes("https://teknoryn.web.app/services/website-development/"),
  );
  assert.ok(urls.includes("https://teknoryn.web.app/contact/"));
  // New public showcase routes are indexable and included.
  assert.ok(urls.includes("https://teknoryn.web.app/ai/"));
  assert.ok(urls.includes("https://teknoryn.web.app/chat/"));
  assert.ok(urls.includes("https://teknoryn.web.app/face-search/"));
  for (const route of [
    "/portal/",
    "/admin/",
    "/start-project/",
    "/ai-help/",
    "/api/",
  ])
    assert.ok(!urls.some((url) => url.includes(route)));
});
