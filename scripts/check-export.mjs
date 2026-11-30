import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";
import assert from "node:assert/strict";
const root = path.resolve("out");
async function walk(dir) {
  const results = [];
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) results.push(...(await walk(p)));
    else if (d.name.endsWith(".html")) results.push(p);
  }
  return results;
}
const files = await walk(root);
let links = 0;
for (const file of files) {
  const html = await readFile(file, "utf8");
  // A route-wide loading boundary can leave React streamed segments hidden until
  // inline JavaScript moves them. Static content must not depend on that script.
  assert.doesNotMatch(
    html,
    /<div\s+hidden(?:="")?\s+id="S:\d+"/,
    `hidden streamed content requires JavaScript in static export: ${file}`,
  );
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `one H1: ${file}`);
  assert.match(html, /<title>[^<]+<\/title>/, `title: ${file}`);
  assert.match(
    html,
    /<meta name="description" content="[^"]+"/,
    `description: ${file}`,
  );
  for (const m of html.matchAll(/(?:href|src)="(\/[^"?#]*)[^"]*"/g)) {
    const url = decodeURIComponent(m[1]);
    if (url.startsWith("//")) continue;
    const target = path.resolve(root, `.${url}`);
    assert.ok(target.startsWith(root + path.sep) || target === root);
    let exists = false;
    for (const p of [
      target,
      path.join(target, "index.html"),
      `${target}.html`,
    ]) {
      try {
        await access(p);
        exists = true;
        break;
      } catch {}
    }
    assert.ok(
      exists,
      `broken local reference ${url} in ${path.relative(root, file)}`,
    );
    links++;
  }
}
for (const url of ["admin", "portal", "start-project", "ai-help"])
  assert.match(
    await readFile(path.join(root, url, "index.html"), "utf8"),
    /name="robots" content="noindex, nofollow"/,
  );
console.log(
  `Checked ${files.length} exported HTML documents and ${links} local references. Private routes are noindex.`,
);
