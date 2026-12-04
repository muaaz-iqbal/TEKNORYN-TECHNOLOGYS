import { publicSitemapUrls } from "../src/lib/sitemap";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  siteOrigin,
  jsonLd,
  pageMetadata,
  canonicalOrigin,
  DEFAULT_SITE_ORIGIN,
} from "../src/lib/site";
import {
  services,
  projects,
  policies,
  articles,
  aiModels,
  deals,
} from "../src/lib/content";

test("canonical origin requires a clean HTTPS origin and defaults to teknoryn.web.app", () => {
  for (const url of [
    "http://example.com",
    "invalid",
    "https://example.com/path",
    "https://u:p@example.com",
    "https://example.com/?q=x",
  ])
    assert.equal(siteOrigin(url), undefined);
  assert.equal(siteOrigin("https://example.com/"), "https://example.com");
  assert.equal(DEFAULT_SITE_ORIGIN, "https://teknoryn.web.app");
  assert.ok(canonicalOrigin.startsWith("https://"));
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
  assert.ok(urls.includes("https://teknoryn.web.app/founder/"));
  assert.ok(urls.includes("https://teknoryn.web.app/contact/"));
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

test("Mizanora-style XML sitemaps, all 7 Founder portraits, AURION AI, RSS, llms.txt and security.txt exist", () => {
  const indexXml = readFileSync("public/sitemap-index.xml", "utf8");
  assert.match(indexXml, /<sitemapindex/);
  assert.match(
    indexXml,
    /https:\/\/teknoryn\.web\.app\/sitemaps\/founder\.xml/,
  );

  const founderXml = readFileSync("public/sitemaps/founder.xml", "utf8");
  assert.match(founderXml, /xmlns:image=/);
  assert.ok(!founderXml.includes("image:geo_location"));
  for (const photo of [
    "muaaz-formal.jpeg",
    "muaaz-black.jpeg",
    "muaaz-minar.jpeg",
    "muaaz-polo.jpeg",
    "muaaz-shades.jpeg",
    "muaaz-college.jpeg",
    "m1-traders.jpeg",
    "logo-512.png",
  ]) {
    assert.ok(founderXml.includes(photo), `Missing ${photo} in founder.xml`);
  }
  assert.match(founderXml, /Muaaz Iqbal/);

  const v4Xml = readFileSync("public/sitemap-v4.xml", "utf8");
  assert.match(v4Xml, /aurion-multimodal-ai-suite-hugging-face/);
  assert.ok(!v4Xml.includes("image:geo_location"));

  const rssXml = readFileSync("public/rss.xml", "utf8");
  assert.match(rssXml, /<rss version="2.0"/);
  assert.match(rssXml, /AURION 3\.1/);

  const llmsTxt = readFileSync("public/llms.txt", "utf8");
  assert.match(llmsTxt, /Muaaz Iqbal/);
  assert.match(llmsTxt, /mizanoraorg\.web\.app/);
  assert.match(llmsTxt, /huggingface\.co\/muaaziqbal\/AURION/);

  const securityTxt = readFileSync("public/.well-known/security.txt", "utf8");
  assert.match(securityTxt, /Contact: mailto:mezanora\.market@gmail\.com/);

  const sitemapTxt = readFileSync("public/sitemap.txt", "utf8")
    .trim()
    .split("\n");
  assert.ok(sitemapTxt.length >= 55);
  for (const line of sitemapTxt) {
    assert.ok(line.startsWith("https://teknoryn.web.app/"));
    assert.ok(line.endsWith("/"));
  }

  const firebaseHosting = JSON.parse(
    readFileSync("firebase.json", "utf8"),
  ).hosting;
  assert.equal(firebaseHosting.trailingSlash, undefined);
  assert.equal(firebaseHosting.cleanUrls, undefined);
  assert.equal(firebaseHosting.rewrites, undefined);

  const rootSitemapXml = readFileSync("public/sitemap.xml", "utf8");
  assert.match(rootSitemapXml, /<urlset/);
  assert.match(rootSitemapXml, /https:\/\/teknoryn\.web\.app\/founder\//);

  const rootRobotsTxt = readFileSync("public/robots.txt", "utf8");
  assert.match(
    rootRobotsTxt,
    /Sitemap: https:\/\/teknoryn\.web\.app\/sitemap\.xml/,
  );
  assert.ok(
    !rootRobotsTxt.includes("Sitemap: https://teknoryn.web.app/rss.xml"),
  );
});
