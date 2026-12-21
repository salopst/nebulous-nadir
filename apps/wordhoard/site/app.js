(() => {
  const ENTRIES = window.WORDHOARD_ENTRIES || [];
  const TALES = window.WORDHOARD_TALES || [];
  const byId = Object.fromEntries(ENTRIES.map((e) => [e.id, e]));

  // --- Theme toggle (light paperSage default, matching yearl.uk) ---
  const themeBtn = document.getElementById("themeToggle");
  if (localStorage.getItem("wordhoard-theme") === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  }
  themeBtn?.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("wordhoard-theme", "light");
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("wordhoard-theme", "dark");
    }
  });

  // --- Guide Persona: Prof. A. E. Walters (Mandy) & The Visiting Don ---
  let activeGuide = "mandy";
  const guidePortrait = document.getElementById("guidePortrait");
  const guideCaption = document.getElementById("guideCaption");
  const guideLabel = document.getElementById("guideLabel");
  const guideSpeech = document.getElementById("guideSpeech");
  const pickMandy = document.getElementById("pickMandy");
  const pickDon = document.getElementById("pickDon");

  const GUIDES = {
    mandy: {
      img: "assets/mandy-walters.jpg",
      alt: "Professor Amanda Walters",
      caption:
        "<strong>Prof. A. E. Walters (Mandy)</strong>English Literature, Cardiff · Librarian-in-Charge, Hobsmarsh · Author of <em>First Eve</em> (CUP, 2002)",
      label: "Mandy’s Marginalia",
      greeting:
        "Do sit down. Everything here comes straight from the TEI P5 XML — no silent tidying of Jackson’s OCR, and no lazy pub-quiz etymologies. Even Keith knows better than to argue with the OED.",
    },
    don: {
      img: "assets/visiting-don.jpg",
      alt: "The Visiting Don in brown corduroy jacket and bow tie",
      caption:
        "<strong>The Visiting Don</strong>Reader in Anglo-Norman Curiosities · Occasionally right about France",
      label: "From the Common Room",
      greeting:
        "In France, yes, of course — we had perfectly tidy words for all of this. Then the English got hold of them, dropped half the syllables, and blamed the Normans seven centuries later.",
    },
  };

  function setGuide(who, customLine) {
    activeGuide = who;
    const g = GUIDES[who];
    if (guidePortrait) {
      guidePortrait.src = g.img;
      guidePortrait.alt = g.alt;
    }
    if (guideCaption) guideCaption.innerHTML = g.caption;
    if (guideLabel) guideLabel.textContent = g.label;
    pickMandy?.classList.toggle("active", who === "mandy");
    pickDon?.classList.toggle("active", who === "don");
    guideSpeak(customLine || g.greeting);
  }

  function guideSpeak(content, isHtml = false) {
    if (!guideSpeech) return;
    if (isHtml) guideSpeech.innerHTML = content;
    else guideSpeech.textContent = content;
  }

  pickMandy?.addEventListener("click", () => setGuide("mandy"));
  pickDon?.addEventListener("click", () => setGuide("don"));

  // --- Primary Tabs ---
  const tabs = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".panel");
  const tabNotes = {
    lexicon: {
      mandy:
        "Every entry is generated from TEI P5 XML. Click any italic cross-reference to follow a Shropshire word straight back to its Old English root.",
      don:
        "Notice how stubbornly Shropshire kept its Old English vocabulary while London was busy borrowing half of Paris.",
    },
    myths: {
      mandy:
        "I once sat through F. R. Leavis talking nonsense about Paradise Lost at seventeen; I have even less patience for people quoting Ivanhoe as a linguistic primary source.",
      don:
        "In France, yes, of course — porc and bœuf meant the live animal too. Sir Walter Scott was writing a romance, not the Middle English Dictionary.",
    },
    letters: {
      mandy:
        "Five perfectly serviceable letters abandoned to Continental printers and impatient scribes. Try the 1500s Printer Mode if you want to see how ‘Ye Olde’ actually happened.",
      don:
        "Continental printers simply did not cast thorn or yogh. One improvises with a y or a z and lets the Scots sort out Menzies.",
    },
    kennings: {
      mandy:
        "Before Milton had Latinate syntax, English poets made do with bone-houses and whale-roads — and managed rather well.",
      don:
        "A compound metaphor for everything. Charming, if occasionally exhausting before breakfast.",
    },
  };

  function activateTab(name) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    panels.forEach((p) => p.classList.toggle("active", p.id === `panel-${name}`));
    if (tabNotes[name]) guideSpeak(tabNotes[name][activeGuide]);
  }

  tabs.forEach((t) => t.addEventListener("click", () => activateTab(t.dataset.tab)));

  // --- Lexicon rendering, A-Z jump bar & pagination ---
  const grid = document.getElementById("entriesGrid");
  const searchInput = document.getElementById("searchInput");
  const filterBtns = document.querySelectorAll(".ctrl-btn[data-filter]");
  const resultSummary = document.getElementById("resultSummary");
  const azBar = document.getElementById("azBar");
  const pager = document.getElementById("lexiconPager");
  const PAGE_SIZE = 15;
  let activeFilter = "all";
  let activeLetter = "all";
  let currentPage = 1;

  function headLetter(hw) {
    const clean = String(hw || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/^[-'’]+/, "")
      .toUpperCase();
    return clean ? clean[0] : "#";
  }

  function renderAzBar() {
    if (!azBar) return;
    const letters = Array.from(new Set(ENTRIES.map((e) => headLetter(e.headword)))).sort();
    azBar.innerHTML = [
      `<button class="az-btn ${activeLetter === "all" ? "active" : ""}" data-letter="all" type="button">All</button>`,
      ...letters.map(
        (l) => `<button class="az-btn ${activeLetter === l ? "active" : ""}" data-letter="${esc(l)}" type="button">${esc(l)}</button>`
      ),
    ].join("");
  }

  azBar?.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-letter]");
    if (!b) return;
    activeLetter = b.dataset.letter;
    currentPage = 1;
    renderAzBar();
    renderEntries();
  });

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function matchesFilter(entry) {
    if (activeFilter === "salop" && entry.section !== "salop") return false;
    if (activeFilter === "old-english" && entry.section !== "old-english") return false;
    if (activeFilter === "uncertain" && !entry.cert) return false;
    if (activeFilter === "bridged" && !(entry.refs || []).some((r) => byId[r])) return false;
    if (activeLetter !== "all" && headLetter(entry.headword) !== activeLetter) return false;
    return true;
  }

  // tools/build.py resolves odd-* tags from the compiled Processing Model.
  function renderExamples(examples) {
    return examples.map((ex) =>
      `<odd-cit><odd-quote>“${esc(ex.quote)}”</odd-quote>${
        ex.bibl ? `<odd-bibl>— ${esc(ex.bibl)}</odd-bibl>` : ""
      }</odd-cit>`
    ).join("");
  }

  function renderEntries() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    const filtered = ENTRIES.filter((e) => {
      if (!matchesFilter(e)) return false;
      if (!q) return true;
      return JSON.stringify(e).toLowerCase().includes(q);
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);

    if (resultSummary) {
      resultSummary.textContent = filtered.length
        ? `Showing ${start + 1}–${start + slice.length} of ${filtered.length} matching TEI entries (${ENTRIES.length} total)`
        : `0 of ${ENTRIES.length} TEI entries`;
    }

    if (pager) {
      if (totalPages > 1) {
        pager.hidden = false;
        pager.innerHTML = `
          <button class="ctrl-btn" id="pagePrev" type="button" ${currentPage <= 1 ? "disabled" : ""}>← Previous</button>
          <span>Page ${currentPage} of ${totalPages}</span>
          <button class="ctrl-btn" id="pageNext" type="button" ${currentPage >= totalPages ? "disabled" : ""}>Next →</button>
        `;
        document.getElementById("pagePrev")?.addEventListener("click", () => {
          if (currentPage > 1) { currentPage--; renderEntries(); window.scrollTo({ top: 0, behavior: "smooth" }); }
        });
        document.getElementById("pageNext")?.addEventListener("click", () => {
          if (currentPage < totalPages) { currentPage++; renderEntries(); window.scrollTo({ top: 0, behavior: "smooth" }); }
        });
      } else {
        pager.hidden = true;
      }
    }

    if (!slice.length) {
      const qEnc = encodeURIComponent(q);
      grid.innerHTML = `<p style="color:var(--fg-muted)">No entries match “${esc(q)}” in Wordhoard yet. Try <em>starve</em>, <em>dord</em>, <em>barleycorn</em>, <em>þe</em>, or <em>Salop</em> — or <a href="https://eldertongue.com/?q=${qEnc}" target="_blank" rel="noopener">search 14,000 Old English headwords on Eldertongue ↗</a>.</p>`;
      return;
    }

    const ELDERTONGUE_SLUGS = {
      wordhord: "wordhord",
      steorfan: "steorfan",
      hnesce: "hnesce",
      laesu: "læsu",
      swin: "swin",
      huswif: "huswif",
      iegland: "iegland",
      banhus: "banhus",
      hwaelweg: "hwælweg",
      wifmann: "wifmann",
      "the-thorn": "þe",
    };

    grid.innerHTML = slice
      .map((e) => {
        const isSalop = e.section === "salop";
        const variants = (e.variants || []).length
          ? `<odd-form-variant>also ${e.variants.map(esc).join(", ")}</odd-form-variant>`
          : "";
        const prons = (e.pronunciations || [])
          .map((p) => {
            const label = p.geo ? ` (<odd-usg>${esc(p.geo)}</odd-usg>)` : "";
            const pron = `<odd-pron>[${esc(p.text)}]</odd-pron>${label}`;
            return p.separateForm ? `<odd-form-pronunciation>${pron}</odd-form-pronunciation>` : pron;
          })
          .join(" · ");
        const grammar = [
          e.grammar.pos && `<odd-pos>${esc(e.grammar.pos)}</odd-pos>`,
          e.grammar.subc && `<odd-subc>${esc(e.grammar.subc)}</odd-subc>`,
        ].filter(Boolean).join(" · ");
        const metaParts = [
          prons,
          grammar && `<odd-gramGrp>${grammar}</odd-gramGrp>`,
          ...[...e.places, ...e.domains, ...e.time].map((u) => `<odd-usg>${esc(u)}</odd-usg>`),
        ].filter(Boolean);

        const senses = e.senses.map((sense, i) => {
          const number = e.senses.length > 1 ? `<strong>${i + 1}.</strong> ` : "";
          const places = sense.places.map((place) => `<odd-usg>${esc(place)}</odd-usg>`).join(", ");
          return `<odd-sense>
            <odd-def>${number}${esc(sense.definition)}${places ? " " + places : ""}</odd-def>
            ${renderExamples(sense.examples)}
          </odd-sense>`;
        }).join("");

        const notes = (e.notes || [])
          .map((n) => `<odd-note><strong>Editorial note:</strong> ${esc(n)}</odd-note>`)
          .join("");

        const refBtns = (e.refs || [])
          .map((rid) => {
            const target = byId[rid];
            if (target) {
              return `<odd-ref data-jump="${esc(rid)}">cf. ${esc(target.headword)}</odd-ref>`;
            }
            return `<span style="color:var(--fg-faint)">cf. #${esc(rid)}</span>`;
          })
          .join("");

        const etSlug = ELDERTONGUE_SLUGS[e.id];
        const etLink = etSlug
          ? `<a class="text-btn" href="https://eldertongue.com/word/${encodeURIComponent(etSlug)}" target="_blank" rel="noopener" title="Inspect full Old English paradigm &amp; Beowulf citations on Eldertongue">Eldertongue ↗</a>`
          : "";

        return `
        <odd-entry id="entry-${esc(e.id)}" data-id="${esc(e.id)}">
          <div class="entry-top">
            <odd-form-lemma><odd-orth>${esc(e.headword)}</odd-orth>${variants}</odd-form-lemma>
            <span class="entry-tags">
              <span class="tag-section">${isSalop ? "Salop · 1879" : "Old English"}</span>
              ${e.cert ? `<span class="tag-ocr">OCR: ${esc(e.cert)}</span>` : ""}
            </span>
          </div>
          ${metaParts.length ? `<p class="entry-meta">${metaParts.join(" · ")}</p>` : ""}
          ${senses}
          ${renderExamples(e.examples)}
          ${e.etymology ? `<odd-etym><strong>Etymology:</strong> ${esc(e.etymology)}</odd-etym>` : ""}
          ${notes}
          <div class="entry-foot">
            <div class="ref-row">${refBtns || `<span style="color:var(--fg-faint)">#${esc(e.id)}</span>`}</div>
            <div class="ref-row">${etLink}<button class="text-btn" data-ask="${esc(e.id)}" type="button">Margin note</button></div>
          </div>
        </odd-entry>`;
      })
      .join("");
  }

  function jumpToEntry(id) {
    activateTab("lexicon");
    activeFilter = "all";
    activeLetter = "all";
    filterBtns.forEach((p) => p.classList.toggle("active", p.dataset.filter === "all"));
    if (searchInput) searchInput.value = "";
    const pos = ENTRIES.findIndex((e) => e.id === id);
    currentPage = pos >= 0 ? Math.floor(pos / PAGE_SIZE) + 1 : 1;
    renderAzBar();
    renderEntries();
    const card = document.getElementById(`entry-${id}`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.add("highlight");
      setTimeout(() => card.classList.remove("highlight"), 1800);
      commentOnEntry(id);
    }
  }

  grid?.addEventListener("click", (ev) => {
    const jumpBtn = ev.target.closest("[data-jump]");
    if (jumpBtn) {
      jumpToEntry(jumpBtn.dataset.jump);
      return;
    }
    const askBtn = ev.target.closest("[data-ask]");
    if (askBtn) commentOnEntry(askBtn.dataset.ask);
  });

  document.body.addEventListener("click", (ev) => {
    const extJump = ev.target.closest("[data-entry-link]");
    if (extJump) {
      ev.preventDefault();
      jumpToEntry(extJump.dataset.entryLink);
      return;
    }
    const taleJump = ev.target.closest("[data-open-tale]");
    if (taleJump) {
      ev.preventDefault();
      const slug = taleJump.dataset.openTale;
      taleCat = "all";
      if (taleCategory) taleCategory.value = "all";
      const idx = TALES.findIndex((t) => t.slug === slug);
      if (idx >= 0) taleIdx = idx;
      activateTab("myths");
      renderTale(true);
    }
  });

  searchInput?.addEventListener("input", () => {
    currentPage = 1;
    renderEntries();
  });
  filterBtns.forEach((p) =>
    p.addEventListener("click", () => {
      activeFilter = p.dataset.filter;
      currentPage = 1;
      filterBtns.forEach((x) => x.classList.toggle("active", x === p));
      renderEntries();
    })
  );

  // --- Common Room Tales (Serendipitous Single-Essay Reader) ---
  const taleStage = document.getElementById("taleStage");
  const taleCategory = document.getElementById("taleCategory");
  const taleCounter = document.getElementById("taleCounter");
  const taleIndex = document.getElementById("taleIndex");
  let taleCat = "all";
  let taleIdx = 0;

  function filteredTales() {
    return taleCat === "all" ? TALES : TALES.filter((t) => t.category === taleCat);
  }

  function wireAnglishDemo() {
    const anglishText = document.getElementById("anglishText");
    if (!anglishText) return;
    const anglishSamples = {
      standard:
        "In December, the parliamentary committee inspected the royal fortress in Shrewsbury, debating agricultural produce, pork prices, and the provincial dialect of the county.",
      anglish:
        "In Yule-month, the folk-moot’s chosen board looked over the kingly stronghold in Scrub-burgh, wrangling over field-yield, swine-flesh worth, and the home-speech of the shire.",
    };
    taleStage.querySelectorAll("[data-anglish]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.anglish;
        taleStage
          .querySelectorAll("[data-anglish]")
          .forEach((b) => b.classList.toggle("active", b === btn));
        anglishText.textContent = anglishSamples[mode];
        guideSpeak(
          mode === "anglish"
            ? "A clever parlour game — and rightly labelled a thought experiment. English was already borrowing Latin and Norse centuries before William landed."
            : "Notice that even in heavily Latinate prose, the skeleton of the sentence — in, the, and, of — remains stubbornly Old English."
        );
      });
    });
  }

  function renderTale(updateHash = false) {
    const list = filteredTales();
    if (!list.length || !taleStage) return;
    if (taleIdx < 0) taleIdx = list.length - 1;
    if (taleIdx >= list.length) taleIdx = 0;
    const t = list[taleIdx];

    if (taleCounter) taleCounter.textContent = `Tale ${taleIdx + 1} of ${list.length}`;
    taleStage.innerHTML = `
      <div class="myth" style="border-top:none;padding-top:.25rem">
        <p class="entry-meta" style="margin:0 0 .35rem;text-transform:uppercase;letter-spacing:.07em">${esc(t.category)}</p>
        <div class="myth-head">
          <h3>${t.number}. ${esc(t.title)}</h3>
          <span class="verdict ${esc(t.verdictClass || "")}">${esc(t.verdict)}</span>
        </div>
        ${t.bodyHtml}
      </div>
    `;
    wireAnglishDemo();

    if (taleIndex) {
      taleIndex.innerHTML = list
        .map(
          (item, i) => `
          <button class="salon-index-item ${i === taleIdx ? "current" : ""}" data-tale-pick="${i}" type="button">
            <span>${item.number}. ${esc(item.title)}</span>
            <span class="entry-meta" style="margin:0;white-space:nowrap">${esc(item.category)}</span>
          </button>`
        )
        .join("");
    }

    if (updateHash) {
      history.replaceState(null, "", `#tale/${t.slug}`);
    }
  }

  if (taleCategory && TALES.length) {
    const cats = Array.from(new Set(TALES.map((t) => t.category)));
    taleCategory.innerHTML = [
      `<option value="all">All themes (${TALES.length})</option>`,
      ...cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`),
    ].join("");
    taleCategory.addEventListener("change", () => {
      taleCat = taleCategory.value;
      taleIdx = 0;
      renderTale(true);
    });
  }

  document.getElementById("talePrev")?.addEventListener("click", () => {
    taleIdx--;
    renderTale(true);
  });
  document.getElementById("taleNext")?.addEventListener("click", () => {
    taleIdx++;
    renderTale(true);
  });
  document.getElementById("taleSurprise")?.addEventListener("click", () => {
    const list = filteredTales();
    if (list.length <= 1) return;
    let next = taleIdx;
    while (next === taleIdx) next = Math.floor(Math.random() * list.length);
    taleIdx = next;
    renderTale(true);
    guideSpeak("Ambushed by serendipity — precisely what a common room is for.");
  });
  taleIndex?.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-tale-pick]");
    if (!b) return;
    taleIdx = Number(b.dataset.talePick);
    renderTale(true);
    const dr = document.getElementById("taleDrawer");
    if (dr) dr.open = false;
    taleStage?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Support #tale/<slug> direct links
  if (location.hash.startsWith("#tale/")) {
    const slug = location.hash.slice(6);
    const found = TALES.findIndex((t) => t.slug === slug);
    if (found >= 0) {
      taleIdx = found;
      activateTab("myths");
    }
  }
  renderTale(false);

  // --- Lost Letters Lab ---
  const LETTERS = {
    thorn: {
      glyph: "þ / Þ",
      name: "Thorn (þorn)",
      ipa: "/θ/ and /ð/",
      origin: "Borrowed straight from the Elder Futhark runic alphabet (ᚦ).",
      death:
        "Killed off because 15th–16th c. Continental printing presses did not stock þ in their type cases; printers substituted blackletter y.",
      fossil: "“Ye Olde” — always pronounced “the”, never “yee”. Still thriving in Icelandic.",
    },
    eth: {
      glyph: "ð / Ð",
      name: "Eth (ðæt)",
      ipa: "/θ/ and /ð/",
      origin: "An Irish-influenced Insular d with a crossbar, used interchangeably with þ in Old English.",
      death: "Faded out in Middle English (c. 1300) earlier than thorn.",
      fossil: "Alive in Icelandic, Faroese, and the IPA symbol for the voiced ‘th’ in ‘this’.",
    },
    ash: {
      glyph: "æ / Æ",
      name: "Ash (æsc)",
      ipa: "/æ/",
      origin: "Named after the ash-tree rune ᚫ; a ligature of a + e for the flat front vowel of Old English.",
      death: "Dropped in Middle English, later revived in Renaissance Latin/Greek spellings.",
      fossil: "Survives in Old English names (Ælfred, Æthelred) and the IPA /æ/.",
    },
    wynn: {
      glyph: "ƿ / Ƿ",
      name: "Wynn (ƿynn, ‘joy’)",
      ipa: "/w/",
      origin: "A runic import (ᚹ) used throughout Old English manuscripts for /w/.",
      death: "Looked too much like p and þ in handwriting; Norman scribes preferred double-u (uu → w).",
      fossil: "Gone from modern spelling, though every w in ‘wordhoard’ was once a crisp ƿ.",
    },
    yogh: {
      glyph: "ȝ / Ȝ",
      name: "Yogh",
      ipa: "/j/, /ɣ/, /x/",
      origin: "Descended from the flat-topped Insular g in Middle English and Older Scots.",
      death: "Replaced by y and gh in England; Scottish printers lacking ȝ substituted a tailed z.",
      fossil: "Scottish surnames Menzies (‘Ming-iss’), Dalziel (‘Dee-ell’), MacKenzie, and capercailzie.",
    },
  };

  const letterDetail = document.getElementById("letterDetail");
  const letterBtns = document.querySelectorAll(".letter-btn");

  function showLetter(key) {
    const info = LETTERS[key];
    if (!info || !letterDetail) return;
    letterBtns.forEach((b) => b.classList.toggle("active", b.dataset.letter === key));
    letterDetail.innerHTML = `
      <p style="margin:0 0 .35rem"><strong style="font-size:1.3rem">${info.glyph}</strong> — <strong>${info.name}</strong> <span style="color:var(--fg-muted);font-family:var(--mono);font-size:.82rem">${info.ipa}</span></p>
      <p style="margin:.25rem 0"><strong>Origin:</strong> ${info.origin}</p>
      <p style="margin:.25rem 0"><strong>Why it vanished:</strong> ${info.death}</p>
      <p style="margin:.25rem 0 0"><strong>Modern fossil:</strong> ${info.fossil}</p>
    `;
  }

  letterBtns.forEach((b) =>
    b.addEventListener("click", () => {
      showLetter(b.dataset.letter);
      guideSpeak(`${LETTERS[b.dataset.letter].name}: ${LETTERS[b.dataset.letter].fossil}`);
    })
  );
  showLetter("thorn");

  const translitInput = document.getElementById("translitInput");
  const translitOutput = document.getElementById("translitOutput");
  let translitMode = "historical";

  function runTranslit() {
    if (!translitInput || !translitOutput) return;
    let s = translitInput.value;
    if (translitMode === "historical") {
      s = s
        .replace(/\bTh/g, "Þ")
        .replace(/\bth/g, "þ")
        .replace(/th/g, "ð")
        .replace(/TH/g, "Þ")
        .replace(/gh/g, "ȝ")
        .replace(/GH/g, "Ȝ")
        .replace(/W/g, "Ƿ")
        .replace(/w/g, "ƿ")
        .replace(/ae/gi, (m) => (m[0] === "A" ? "Æ" : "æ"));
    } else {
      s = s
        .replace(/\bThe\b/g, "Ye")
        .replace(/\bthe\b/g, "ye")
        .replace(/\bThat\b/g, "Yat")
        .replace(/\bthat\b/g, "yat")
        .replace(/gh/g, "z")
        .replace(/\by([aeiou])/gi, "z$1")
        .replace(/w/g, "vv")
        .replace(/W/g, "VV");
    }
    translitOutput.textContent = s;
  }

  translitInput?.addEventListener("input", runTranslit);
  document.querySelectorAll("[data-tmode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      translitMode = btn.dataset.tmode;
      document
        .querySelectorAll("[data-tmode]")
        .forEach((b) => b.classList.toggle("active", b === btn));
      runTranslit();
    });
  });
  runTranslit();

  // --- Kenning Forge ---
  const KENNING_A = [
    { oe: "bān", gloss: "bone" },
    { oe: "hwæl", gloss: "whale" },
    { oe: "word", gloss: "word" },
    { oe: "sweord", gloss: "sword" },
    { oe: "hring", gloss: "ring" },
    { oe: "stān", gloss: "stone" },
    { oe: "wīnd", gloss: "wind" },
    { oe: "leasow", gloss: "pasture (Salop)" },
    { oe: "huz-buz", gloss: "cockchafer (Salop)" },
  ];
  const KENNING_B = [
    { oe: "hūs", gloss: "house" },
    { oe: "weg", gloss: "way / road" },
    { oe: "hord", gloss: "hoard / treasury" },
    { oe: "lēoma", gloss: "gleam / flash" },
    { oe: "gifa", gloss: "giver" },
    { oe: "fæt", gloss: "vessel" },
    { oe: "bōc", gloss: "book" },
    { oe: "þēof", gloss: "thief" },
  ];
  const ATTESTED = {
    "bān-hūs": "Attested in Beowulf — the human body.",
    "hwæl-weg": "Attested in The Seafarer — the open sea.",
    "word-hord": "Attested in Beowulf (l. 259) — vocabulary, treasury of speech.",
    "sweord-lēoma": "Attested in The Fight at Finnsburh — the flash of battle.",
    "hring-gifa": "Attested in Old English verse — a generous lord.",
  };

  const selA = document.getElementById("kenningA");
  const selB = document.getElementById("kenningB");
  const kenningWord = document.getElementById("kenningWord");
  const kenningGloss = document.getElementById("kenningGloss");

  if (selA && selB) {
    selA.innerHTML = KENNING_A.map(
      (x, i) => `<option value="${i}">${x.oe} (${x.gloss})</option>`
    ).join("");
    selB.innerHTML = KENNING_B.map(
      (x, i) => `<option value="${i}">${x.oe} (${x.gloss})</option>`
    ).join("");
  }

  function updateKenning() {
    if (!selA || !selB) return;
    const a = KENNING_A[selA.value];
    const b = KENNING_B[selB.value];
    const combo = `${a.oe}-${b.oe}`;
    kenningWord.textContent = combo;
    const real = ATTESTED[combo];
    kenningGloss.innerHTML = real
      ? `<strong>Literally:</strong> “${a.gloss}-${b.gloss}” — <strong style="color:var(--sage)">${real}</strong>`
      : `<strong>Literally:</strong> “${a.gloss}-${b.gloss}” — freshly coined.`;
  }

  selA?.addEventListener("change", updateKenning);
  selB?.addEventListener("change", updateKenning);
  document.getElementById("randomKenning")?.addEventListener("click", () => {
    selA.value = Math.floor(Math.random() * KENNING_A.length);
    selB.value = Math.floor(Math.random() * KENNING_B.length);
    updateKenning();
  });
  updateKenning();

  // --- Marginalia Notes & Quick Quiz ---
  const ENTRY_NOTES = {
    clem: "‘Clemmed an’ starvin’’ is not tautology in Shropshire: clem is hunger (OE clæmman, to pinch), while starve kept the cold half of OE steorfan (‘to die’).",
    steorfan: "Old English steorfan meant simply ‘to die’ — like German sterben. London narrowed it to hunger; Shropshire narrowed it to cold.",
    nesh: "Turn the page in Jackson. The lads by the fire are still examples of the first sense. The second, from Wem, is a judgement on someone’s willingness to work.",
    leasow: "In 1874, Corve Dale elders were already scolding younger speakers for saying ‘corn-leasow’. Every generation imagines the language is collapsing on its watch.",
    "huz-buz": "Uncertain OCR headword, corroborated by Jackson’s ‘humber’ entry as a cockchafer — still flagged until we inspect the page image.",
    "hussy-huswife": "From mistress of the household (hūswīf) to ‘hussy’ — and in Shropshire, a rolled-up cloth sewing kit. Men have always been nervous around women who run a house.",
    swin: "The single quickest way to puncture the 1066 pig/pork legend: Anglo-Saxons called them swīn, not pigs.",
    scrobbesbyrig: "You presented our Norman clerks with ‘Scrobbesbyrig’ — a word consisting entirely of consonants and gravel. We smoothed it into ‘Salop’. Frankly, Shropshire owes us a thank-you note.",
    iegland: "Sixteenth-century English scholars wedged a silent ‘s’ into native Old English īegland to look Latin. In France we at least have the decency to make half the entire word silent, not just one letter.",
    "the-thorn": "Pronounced ‘the’, never ‘yee’. If you say ‘Yee Oldee’ in my library, you will be asked to leave.",
    ackern: "Welsh ‘achreth’ (a trembling) stepping straight over the border into Pulverbatch and Wem. Borderland English has always been wonderfully porous.",
    dord: "A typo that lived in Webster’s from 1934 to 1947 with its own pronunciation (/dɔːrd/). Walter W. Skeat — dedicatee of Jackson’s Shropshire Word-Book — literally coined ‘ghost-word’ for this exact sin.",
    gyrle: "In Middle English, ‘girl’ meant any child; ‘knave girl’ was a boy and ‘gay gerles’ was poetic alliteration for brightly dressed young women. Meanwhile ‘boy’ climbed up from ‘low servant’.",
    mileway: "Twenty minutes — one-third of an hour, the time to walk a mile. Unlike ‘whispershot’, which W. S. Gilbert invented as a joke in 1863.",
    barleycorn: "Three grains of barley to the inch — and you still buy your shoes in barleycorns while France defines the metre by the speed of light.",
    wifmann: "Old English made wīf (‘woman’) neuter and wīfmann (‘woman-person’) masculine, then blamed the Vikings when the gender system collapsed.",
  };

  const NOTES_LIST = [
    "Georgina Jackson dedicated her 1879 Shropshire Word-Book to Walter W. Skeat — the first Professor of Anglo-Saxon at Cambridge.",
    "‘Pig’ isn’t even Old English (that was swīn), and medieval English used ‘pork’ for live pigs too. Sir Walter Scott’s Ivanhoe (1819) did the rest.",
    "‘Apron’ used to be ‘a napron’ (kin to napkin). English speakers misheard the boundary and stole the n onto ‘an’.",
    "Same trick in reverse: ‘an ekename’ (an also-name) became ‘a nickname’, and ‘an ewt’ became ‘a newt’.",
    "Scottish surname ‘Menzies’ is pronounced ‘Ming-iss’ because the z is actually a dead letter — yogh (ȝ) — substituted by early printers.",
    "In Old English, ‘mann’ simply meant human; ‘wīfmann’ was woman and ‘wermann’ was man (as in werewolf).",
  ];
  let noteIdx = 0;

  const QUIZZES = [
    {
      q: "True or False: In 1066, Anglo-Saxons called the live animal ‘pig’ while Normans called the meat ‘pork’.",
      ans: false,
      explain: "False. Old English used ‘swīn’, and ‘pork’ entered English around 1300 — when it also meant a live pig.",
    },
    {
      q: "True or False: ‘Ye’ in ‘Ye Olde Tea Shoppe’ was pronounced ‘the’, not ‘yee’.",
      ans: true,
      explain: "True. The ‘y’ was a Continental printer’s stand-in for thorn (þ), distinct from the pronoun ye/ȝe.",
    },
    {
      q: "True or False: In 1879 Shropshire dialect, ‘starving’ meant dying of hunger.",
      ans: false,
      explain: "False. Jackson explicitly notes Shropshire used ‘starve’ strictly for cold, and ‘clem’ for hunger.",
    },
    {
      q: "True or False: The silent ‘s’ in ‘island’ was borrowed by mistake from Latin ‘insula’.",
      ans: true,
      explain: "True. ‘Island’ is native Old English īegland; 16th-century scholars wedged the ‘s’ in by false analogy.",
    },
  ];
  let quizIdx = 0;

  function commentOnEntry(id) {
    const e = byId[id];
    if (!e) return;
    if (id === "scrobbesbyrig" || id === "swin") {
      setGuide("don", ENTRY_NOTES[id]);
      return;
    }
    guideSpeak(ENTRY_NOTES[id] || `“${e.headword}”: ${e.definition}`);
  }

  document.getElementById("guideNext")?.addEventListener("click", () => {
    guideSpeak(NOTES_LIST[noteIdx % NOTES_LIST.length]);
    noteIdx++;
  });

  document.getElementById("guideQuiz")?.addEventListener("click", () => {
    const item = QUIZZES[quizIdx % QUIZZES.length];
    quizIdx++;
    guideSpeak(
      `<strong>Quick check:</strong> ${esc(item.q)}<div style="margin-top:.5rem;display:flex;gap:.4rem"><button class="ctrl-btn" data-qans="true" type="button">True</button><button class="ctrl-btn" data-qans="false" type="button">False</button></div>`,
      true
    );
    guideSpeech.querySelectorAll("[data-qans]").forEach((b) => {
      b.addEventListener("click", () => {
        const right = (b.dataset.qans === "true") === item.ans;
        guideSpeak(
          `<strong>${right ? "Quite right." : "Not quite."}</strong> ${esc(item.explain)}`,
          true
        );
      });
    });
  });

  renderAzBar();
  renderEntries();
})();
