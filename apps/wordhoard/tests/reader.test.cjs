const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("@playwright/test");

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "wordhoard-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  for (const dir of ["data", "tools", "site"]) {
    fs.cpSync(path.join(__dirname, "..", dir), path.join(cwd, dir), { recursive: true });
  }
  return cwd;
}

test("Search returns the Wem sense with its own quotation and page reference", async (t) => {
  const cwd = fixture(t);
  execFileSync("python3", ["tools/build.py"], { cwd });
  const { default: worker } = await import("../src/index.js");
  const env = {
    ASSETS: {
      fetch(url) {
        assert.equal(url.pathname, "/entries.json");
        return new Response(fs.readFileSync(path.join(cwd, "dist/entries.json")));
      },
    },
  };
  for (const query of ["Wem", "lacking energy", "under a cow"]) {
    const request = new Request("https://wordhoard.test/api/search?q=" + encodeURIComponent(query));
    const response = await worker.fetch(request, env);
    const { hits } = await response.json();
    const nesh = hits.find((entry) => entry.id === "nesh");
    assert.ok(nesh, query);
    assert.deepEqual(nesh.places, []);
    assert.deepEqual(nesh.senses.map((s) => s.places), [["Common (county-wide)"], ["Wem"]]);
    assert.deepEqual(nesh.senses[0].examples.map((e) => e.bibl), ["Jackson, p. 298", "Jackson, p. 299"]);
    assert.equal(nesh.senses[1].examples.length, 1);
    assert.equal(nesh.senses[1].examples[0].bibl, "Jackson, p. 299");
    assert.match(nesh.senses[1].examples[0].quote, /under a cow/);
  }
});

test("Wordhoard renders the ODD and keeps Jackson's examples with their senses", async (t) => {
  const cwd = fixture(t);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(3000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const odd = path.join(cwd, "data/tei/wordhoard.odd.xml");
  const source = fs.readFileSync(odd, "utf8");
  const card = page.locator("#entry-nesh");
  const search = page.locator("#searchInput");

  for (const heading of ["h3", "h2"]) {
    fs.writeFileSync(odd, source.replace(/h[1-6]\.headword/, heading + ".headword"));
    execFileSync("python3", ["tools/build.py"], { cwd });
    await page.goto(pathToFileURL(path.join(cwd, "dist/index.html")).href);
    await search.fill("under a cow");
    assert.equal(await card.locator(heading + ".headword").textContent(), "nesh");
    assert.equal(await card.locator(".tag-ocr").count(), 0);
    const senses = card.locator(".sense");
    assert.equal(await senses.count(), 2);
    assert.deepEqual(await senses.locator(".usg").allTextContents(), ["Common (county-wide)", "Wem"]);
    assert.equal(await senses.first().locator(".entry-quote").count(), 2);
    assert.doesNotMatch(await senses.first().textContent(), /Wem|under a cow/);
    assert.match(await senses.last().textContent(), /poor-spirited; lacking energy.*Wem/s);
    assert.match(await senses.last().textContent(), /under a cow.*p\. 299/s);
    assert.equal(await card.locator(".entry-quote").count(), 3);
    await search.fill("Wem");
    assert.equal(await card.count(), 1);
    await search.fill("wordhord onlēac");
    assert.equal(await page.locator("#entry-wordhord .entry-quote").count(), 1);
  }
  assert.deepEqual(errors, []);
});
