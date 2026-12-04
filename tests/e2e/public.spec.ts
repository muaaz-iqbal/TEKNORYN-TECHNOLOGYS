import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
test("home navigation, FAQ and concepts are useful", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Real possibilities.",
  );
  await page
    .getByText("I have an idea, but no technical brief. Can we still talk?")
    .click();
  await expect(page.locator("details").first()).toHaveAttribute("open", "");
  await page
    .getByRole("link", { name: "Explore Our Work", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "An idea of what’s possible.",
  );
  await page
    .getByRole("button", { name: "AI & Automation", exact: true })
    .click();
  await expect(page.getByRole("status")).toHaveText("1 concept project");
  await page.getByRole("textbox", { name: "Search concepts" }).fill("no match");
  await expect(
    page.getByRole("heading", { name: "No concepts match that search." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("status")).toHaveText("3 concept projects");
});
test("currency is explicit and no prices are fabricated", async ({ page }) => {
  await page.goto("/pricing/");
  await page.getByRole("button", { name: "USD", exact: true }).click();
  await expect(
    page.getByText("Proposal in USD · Regional starting prices apply"),
  ).toHaveCount(3);
  await page.getByRole("link", { name: "Request a quote" }).first().click();
  await page
    .getByLabel("What problem are you trying to solve?")
    .fill("We need a useful dashboard for our small operations team.");
  await page
    .getByLabel("What would a useful outcome look like?")
    .fill("A shared and clear list of tasks.");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByLabel("Preferred quote currency")).toHaveValue("USD");
});
test("local brief validates, saves, restores and downloads without submission", async ({
  page,
}) => {
  const externalWrites: string[] = [];
  page.on("request", (r) => {
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(r.method()) &&
      !r.url().includes("/_next/") &&
      // The exact export may initialize App Check; this synthetic attestation
      // request is not brief transmission. All real Firebase writes are blocked.
      ![
        "firebaseappcheck.googleapis.com",
        "content-firebaseappcheck.googleapis.com",
      ].includes(new URL(r.url()).hostname)
    )
      externalWrites.push(r.url());
  });
  await page.goto("/start-project/");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Tell us about your idea." }),
  ).toBeVisible();
  await page
    .getByLabel("What problem are you trying to solve?")
    .fill("We need a useful dashboard for our small operations team.");
  await page
    .getByLabel("What would a useful outcome look like?")
    .fill("A shared and clear list of tasks.");
  await page.getByRole("button", { name: "Save local draft" }).click();
  await expect(page.getByRole("status").last()).toContainText(
    "Nothing has been sent.",
  );
  await page.reload();
  await page.getByRole("button", { name: "Load saved draft" }).click();
  await expect(
    page.getByLabel("What problem are you trying to solve?"),
  ).toHaveValue(/dashboard/);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByText("Private attachments unavailable")).toBeVisible();
  await expect(page.locator("input[type=file]")).toHaveCount(0);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Your name").fill("Example client");
  await page.getByLabel("Contact email").fill("client@example.com");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Review brief" }).click();
  await expect(
    page.getByRole("heading", { name: "Your idea, organized." }),
  ).toBeVisible();
  const event = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download brief", exact: true })
    .click();
  const download = await event;
  expect(download.suggestedFilename()).toContain("LOCAL-COPY");
  expect(externalWrites).toEqual([]);
  await page.getByRole("button", { name: "Clear draft & form" }).click();
  expect(
    await page.evaluate(() => localStorage.getItem("teknoryn:brief:v1")),
  ).toBeNull();
});
test("private routes fail closed without login or privileged controls", async ({
  page,
}) => {
  for (const route of ["/portal/", "/admin/"]) {
    await page.goto(route);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Your identity", { exact: true })).toHaveCount(
      0,
    );
    await expect(
      page.getByText("Administrator identity confirmed.", { exact: true }),
    ).toHaveCount(0);
    // A configured build now offers real Firebase sign-in; a config-free build retains its gate.
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(
      "Checking your account…",
    );
  }
});
test("mobile navigation and critical layouts do not overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Our Work" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "An idea of what’s possible.",
  );
  for (const route of [
    "/",
    "/services/",
    "/pricing/",
    "/work/",
    "/start-project/",
    "/founder/",
  ]) {
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  }
});
test("public pages meet automated WCAG A/AA checks", async ({ page }) => {
  for (const route of ["/", "/services/", "/work/", "/start-project/"]) {
    await page.goto(route);
    const a = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(a.violations, JSON.stringify(a.violations, null, 2)).toEqual([]);
  }
});

test("corrupted drafts fail safely and offline editing remains honest", async ({
  page,
  context,
}) => {
  await page.goto("/start-project/");
  await page.evaluate(() =>
    localStorage.setItem("teknoryn:brief:v1", '{"role":"admin"}'),
  );
  await page.getByRole("button", { name: "Load saved draft" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "The saved draft" }),
  ).toContainText("could not be read");
  await context.setOffline(true);
  await expect(page.getByText("You’re offline.")).toBeVisible();
  await page
    .getByLabel("What problem are you trying to solve?")
    .fill("A useful description prepared while the browser is offline.");
  await page.getByRole("button", { name: "Save local draft" }).click();
  await expect(page.getByRole("status").last()).toContainText(
    "Nothing has been sent.",
  );
  await context.setOffline(false);
  await page.getByRole("button", { name: "Clear draft & form" }).click();
});

test("public content is available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(
    `${process.env.TEST_BASE_URL || "http://127.0.0.1:3000"}/services/website-development/`,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Website Development",
  );
  await expect(page.getByText("Start with the outcome.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Discuss your project" }),
  ).toHaveAttribute("href", "/start-project/");
  await page.goto(`${process.env.TEST_BASE_URL || "http://127.0.0.1:3000"}/`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Real possibilities.",
  );
  for (const toggle of await page.locator(".motion-toggle").all())
    await expect(toggle).toBeHidden();
  expect(
    await page
      .locator(".hero-art img")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await expect(page.locator("#craft-principle")).toContainText(
    "First, make the problem clear.",
  );
  for (const route of ["/services/", "/work/", "/about/"]) {
    await page.goto(
      `${process.env.TEST_BASE_URL || "http://127.0.0.1:3000"}${route}`,
    );
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  await context.close();
});

test("detail pages and narrow mobile brief pass automated accessibility checks", async ({
  page,
}) => {
  for (const route of [
    "/founder/",
    "/contact/",
    "/pricing/",
    "/services/web-applications/",
    "/work/orbit-workspace/",
    "/policies/privacy/",
    "/portal/",
  ]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations,
      JSON.stringify(results.violations, null, 2),
    ).toEqual([]);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/start-project/");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations,
    JSON.stringify(results.violations, null, 2),
  ).toEqual([]);
});

test("design principles are interactive and decorative motion can be paused", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const pause = page.locator(".hero").getByRole("button", {
    name: "Pause decorative animations",
    exact: true,
  });
  await expect(pause).toBeVisible();
  await pause.click();
  await expect(page.locator(".experience-shell")).toHaveAttribute(
    "data-motion",
    "paused",
  );
  await expect(
    page.locator(".hero").getByRole("button", {
      name: "Play decorative animations",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    await page
      .locator(".hero-art img")
      .evaluate((el) => getComputedStyle(el).animationPlayState),
  ).toBe("paused");
  await page.getByRole("button", { name: "Structure", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Structure", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#craft-principle")).toContainText(
    "A strong foundation, by design.",
  );
  await page.getByRole("button", { name: "Care", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#craft-principle")).toContainText(
    "The small details are the work.",
  );
  await page
    .locator(".hero")
    .getByRole("button", { name: "Play decorative animations", exact: true })
    .click();
  await expect(page.locator(".experience-shell")).toHaveAttribute(
    "data-motion",
    "playing",
  );
  expect(errors).toEqual([]);
});
test("system reduced-motion preference overrides animation, including live changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const control = page.locator(".hero").getByRole("button", {
    name: "Decorative animations disabled by your reduced-motion preference",
  });
  await expect(control).toBeDisabled();
  await expect(page.locator(".experience-shell")).toHaveAttribute(
    "data-motion",
    "paused",
  );
  expect(
    await page
      .locator(".hero-art img")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(
    page.locator(".hero").getByRole("button", {
      name: "Pause decorative animations",
      exact: true,
    }),
  ).toBeEnabled();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(control).toBeDisabled();
});
test("new artwork loads on narrow screens and design controls pass accessibility checks", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.locator(".craft-studio").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Structure", exact: true }).click();
  for (const selector of [".hero-art img", ".craft-art-panel img"]) {
    await expect(page.locator(selector)).toHaveJSProperty("complete", true);
    expect(
      await page
        .locator(selector)
        .evaluate((el) => (el as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0);
    expect(
      await page
        .locator(selector)
        .evaluate((el) => (el as HTMLImageElement).currentSrc),
    ).toContain("-small.webp");
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations,
    JSON.stringify(results.violations, null, 2),
  ).toEqual([]);
});

test("confirmed contact and secure-submit gate replace the old unavailable notice", async ({
  page,
}) => {
  await page.goto("/contact/");
  await expect(
    page.getByRole("link", { name: "mezanora.market@gmail.com", exact: true }),
  ).toHaveAttribute("href", "mailto:mezanora.market@gmail.com");
  await page.goto("/start-project/");
  await expect(
    page.getByText("Prepare a brief, not a live submission."),
  ).toHaveCount(0);
  await page
    .getByLabel("What problem are you trying to solve?")
    .fill("We need a clear enquiry workflow for our small team.");
  await page
    .getByLabel("What would a useful outcome look like?")
    .fill("A secure conversation with the company.");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Your name").fill("Client");
  await page.getByLabel("Contact email").fill("client@example.com");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Review brief" }).click();
  await expect(
    page.getByRole("link", { name: "Sign in before submitting" }),
  ).toBeVisible();
  await expect(
    page.getByText("Enquiry saved in Firebase.", { exact: true }),
  ).toHaveCount(0);
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(scan.violations, JSON.stringify(scan.violations, null, 2)).toEqual([]);
});

test("ten-direction art studio is interactive and never auto-advances", async ({
  page,
}) => {
  await page.goto("/");
  const studio = page.locator(".possibility-studio");
  await expect(
    studio.getByRole("heading", { name: "A sharper digital presence." }),
  ).toBeVisible();
  const chips = studio
    .getByRole("group", { name: "Choose a direction" })
    .getByRole("button");
  await expect(chips).toHaveCount(10);
  for (let index = 0; index < 10; index++) {
    await chips.nth(index).click();
    await expect(chips.nth(index)).toHaveAttribute("aria-pressed", "true");
    const image = studio.locator(".banner-art img");
    await expect(image).toBeVisible();
    await expect(image).toHaveJSProperty("complete", true);
    expect(
      await image.evaluate((img: HTMLImageElement) => img.naturalWidth),
    ).toBeGreaterThan(0);
  }
  await studio.getByRole("button", { name: "Next direction" }).click();
  await expect(chips.first()).toHaveAttribute("aria-pressed", "true");
  await studio.getByRole("button", { name: "Previous direction" }).click();
  await expect(chips.last()).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await studio
      .locator(".banner-art img")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
});

test("AI Help gates requests, written guides work, and no model request is sent without verified consent", async ({
  page,
}) => {
  const modelRequests: string[] = [];
  // Explicit gate-only fixture: no production account, attestation or model request.
  for (const url of [
    "https://identitytoolkit.googleapis.com/**",
    "https://securetoken.googleapis.com/**",
    "https://firebaseappcheck.googleapis.com/**",
    "https://content-firebaseappcheck.googleapis.com/**",
    "https://www.google.com/recaptcha/**",
    "https://www.gstatic.com/recaptcha/**",
  ])
    await page.route(url, (route) => route.abort());
  await page.route("https://firebasevertexai.googleapis.com/**", (route) => {
    modelRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto("/ai-help/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Good questions. Better beginnings.",
  );
  if (process.env.NEXT_PUBLIC_FIREBASE_AI_ENABLED === "true") {
    await expect(
      page.getByText("AI configured · not a human", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Ask AI", exact: true }),
    ).toBeDisabled();
    await page
      .getByLabel("Your planning question", { exact: true })
      .fill("Help me plan a simple website.");
    await page.locator(".ai-composer input[type=checkbox]").check();
    await expect(
      page.getByRole("button", { name: "Ask AI", exact: true }),
    ).toBeDisabled();
  } else {
    await expect(page.getByText("Live AI off", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Ask AI", exact: true }),
    ).toHaveCount(0);
  }
  await page
    .getByRole("button", { name: "Explore useful AI", exact: true })
    .click();
  await expect(page.locator(".ai-guide-detail")).toContainText(
    "public or synthetic examples",
  );
  await page
    .getByRole("button", { name: "Keep the scope manageable", exact: true })
    .click();
  await expect(page.locator(".ai-guide-detail")).toContainText(
    "written PKR or USD proposal",
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  expect(await page.locator("input[type=file]").count()).toBe(0);
  expect(modelRequests).toEqual([]);
  for (const width of [360, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations, JSON.stringify(scan.violations, null, 2)).toEqual(
      [],
    );
  }
});

test("service banner loads responsively and its motion can be paused", async ({
  page,
}) => {
  await page.goto("/services/api-integrations/");
  const img = page.locator(".heading-banner img");
  await expect(img).toBeVisible();
  await expect(img).toHaveJSProperty("complete", true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await img.evaluate((el) => getComputedStyle(el).animationName)).toBe(
    "none",
  );
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(img).toHaveJSProperty("complete", true);
  expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(
    "-small.webp",
  );
});

test("multi-theme switcher, Android quick app bar, founder portraits and Mizanora sitemaps work cleanly", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const dock = page.getByRole("navigation", { name: "Quick app bar" });
  await expect(dock).toBeVisible();
  for (const label of [
    "Home",
    "Services",
    "Pricing",
    "AI Chat",
    "Session",
    "Admin",
  ]) {
    await expect(dock.getByRole("link", { name: label })).toBeVisible();
  }

  // Switch to Clean Daylight theme via hero switcher and verify WCAG 2.2 AA contrast
  await page
    .getByRole("group", { name: "Choose color theme" })
    .first()
    .getByRole("button", { name: "Light", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const lightScan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(lightScan.violations, JSON.stringify(lightScan.violations)).toEqual(
    [],
  );

  // Switch to Midnight AMOLED theme and verify Founder page portraits
  await page
    .getByRole("group", { name: "Choose color theme" })
    .first()
    .getByRole("button", { name: "AMOLED", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "amoled");

  await page.goto("/founder/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Muaaz Iqbal" }),
  ).toBeVisible();
  for (const photo of [
    "muaaz-formal.jpeg",
    "muaaz-black.jpeg",
    "muaaz-minar.jpeg",
    "muaaz-polo.jpeg",
    "muaaz-shades.jpeg",
    "muaaz-college.jpeg",
    "m1-traders.jpeg",
  ]) {
    await expect(page.locator(`img[src*="${photo}"]`).first()).toBeVisible();
  }
  await expect(
    page.locator('a[href="https://mizanoraorg.web.app/"]').first(),
  ).toBeVisible();
  await expect(
    page.locator('a[href="https://huggingface.co/muaaziqbal/AURION"]').first(),
  ).toBeVisible();

  // Verify interactive Studio Chat v4 works cleanly with zero page errors
  await page.goto("/chat/");
  await page
    .getByRole("button", { name: "AURION 3.1 & Mizanora", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "What models & GGUF sizes are inside AURION 3.1?",
    })
    .click();
  await expect(
    page.getByText("AURION 3.1 — Everything · Organization Edition").first(),
  ).toBeVisible();
  const chatScan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(chatScan.violations, JSON.stringify(chatScan.violations)).toEqual([]);

  // Verify Mizanora-style XML sitemaps, v4 sitemap, Founder image sitemap, and security.txt
  const sitemapIndex = await request.get("/sitemap-index.xml");
  expect(sitemapIndex.ok()).toBeTruthy();
  expect(await sitemapIndex.text()).toContain("sitemaps/founder.xml");

  const founderSitemap = await request.get("/sitemaps/founder.xml");
  expect(founderSitemap.ok()).toBeTruthy();
  const founderText = await founderSitemap.text();
  expect(founderText).toContain("muaaz-formal.jpeg");
  expect(founderText).toContain("muaaz-minar.jpeg");
  expect(founderText).toContain("m1-traders.jpeg");

  const secTxt = await request.get("/.well-known/security.txt");
  expect(secTxt.ok()).toBeTruthy();
  expect(await secTxt.text()).toContain("mezanora.market@gmail.com");

  const plainSitemap = await request.get("/sitemap.txt");
  expect(plainSitemap.ok()).toBeTruthy();
  expect(await plainSitemap.text()).toContain(
    "https://teknoryn.web.app/founder/",
  );
});

test("Mizanora-style /sitemaps/ directory page meets WCAG 2.2 AA", async ({
  page,
}) => {
  await page.goto("/sitemaps/");
  await expect(
    page.getByRole("heading", {
      name: "Sitemaps & Search Indexing Directory",
      level: 1,
    }),
  ).toBeVisible();
  const sitemapsScan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    sitemapsScan.violations,
    JSON.stringify(sitemapsScan.violations),
  ).toEqual([]);
});

test("Official 3D studio video & YouTube publish kit page meets WCAG 2.2 AA", async ({
  page,
}) => {
  await page.goto("/video/");
  await expect(
    page.getByRole("heading", {
      name: /See everything we build/i,
      level: 1,
    }),
  ).toBeVisible();
  await expect(page.getByText("1-Click YouTube Publish Package")).toBeVisible();
  const videoScan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(videoScan.violations, JSON.stringify(videoScan.violations)).toEqual(
    [],
  );
});
