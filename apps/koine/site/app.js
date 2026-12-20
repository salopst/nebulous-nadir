(() => {
  const WOTD = window.KOINE_WOTD || [];
  const MOUNCE = window.KOINE_MOUNCE || [];
  const STORAGE_KEY = "koine-mounce-progress-v1";

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripGreek(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ς/g, "σ")
      .toLowerCase();
  }

  // Approximate Greek -> Latin transliteration for accent-insensitive Latin search
  const GR_LATIN = {
    α: "a", β: "b", γ: "g", δ: "d", ε: "e", ζ: "z", η: "e", θ: "th",
    ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p",
    ρ: "r", σ: "s", τ: "t", υ: "u", φ: "ph", χ: "ch", ψ: "ps", ω: "o",
  };
  function toLatin(gr) {
    return stripGreek(gr).replace(/[α-ω]/g, (c) => GR_LATIN[c] || c);
  }

  // --- Theme toggle ---
  const themeBtn = document.getElementById("themeToggle");
  if (localStorage.getItem("koine-theme") === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    if (themeBtn) themeBtn.textContent = "Warm paper";
  }
  themeBtn?.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("koine-theme", "light");
      themeBtn.textContent = "Dark paper";
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("koine-theme", "dark");
      themeBtn.textContent = "Warm paper";
    }
  });

  // --- Margin Guide (Jerome's Desk / Visiting Don) ---
  const guidePortrait = document.getElementById("guidePortrait");
  const guideCaption = document.getElementById("guideCaption");
  const guideLabel = document.getElementById("guideLabel");
  const guideSpeech = document.getElementById("guideSpeech");
  const pickJerome = document.getElementById("pickJerome");
  const pickDon = document.getElementById("pickDon");
  const pickMandy = document.getElementById("pickMandy");

  const GUIDES = {
    jerome: {
      img: "assets/st-jerome.jpg",
      alt: "Caravaggio, Saint Jerome Writing",
      caption:
        "<strong>From Jerome’s Desk</strong>Caravaggio, <em>Saint Jerome Writing</em> (c. 1605) · Translator of the Vulgate, chronic grumbler about sloppy copyists",
      label: "Scriptorium Note",
      line: "Notice how kword only prints SBLGNT beside NA28 when the two critical texts actually differ — as in Luke 23:2 (αὑτὸν vs ἑαυτὸν).",
    },
    don: {
      img: "assets/visiting-don.jpg",
      alt: "The Resident Scholar",
      caption:
        "<strong>The Resident Scholar</strong>Visiting Fellow in Franco-Hellenic Irritations · Defender of the silent <em>h aspiré</em>",
      label: "Common Room Aside",
      line: "Stupidité! Present, rough; absent, smooth. A Frenchman has no need to mark a silent h. We simply write the h itself, say nothing, and forbid liaison when it suits our mood. « Les doigts dans le nez », as my Mémère used to say.",
    },
    mandy: {
      img: "assets/mandy-walters.jpg",
      alt: "Professor Amanda Walters",
      caption:
        "<strong>Prof. A. E. Walters (Mandy)</strong>English Literature, Cardiff · Librarian-in-Charge, Hobsmarsh · Author of <em>First Eve</em> (CUP, 2002)",
      label: "Mandy’s Marginalia",
      line: "Ha! And the maddening thing is the Greeks nearly had your system. Heta was the h, whole and honest, until Athens borrowed the Ionic alphabet — and Aristophanes of Byzantium chopped the old letter in half. Two thousand years of schoolboys squinting at commas.",
    },
  };

  function setGuide(who, line) {
    const g = GUIDES[who];
    if (guidePortrait) {
      guidePortrait.src = g.img;
      guidePortrait.alt = g.alt;
    }
    if (guideCaption) guideCaption.innerHTML = g.caption;
    if (guideLabel) guideLabel.textContent = g.label;
    pickJerome?.classList.toggle("active", who === "jerome");
    pickDon?.classList.toggle("active", who === "don");
    pickMandy?.classList.toggle("active", who === "mandy");
    if (guideSpeech) guideSpeech.textContent = line || g.line;
  }

  pickJerome?.addEventListener("click", () => setGuide("jerome"));
  pickDon?.addEventListener("click", () => setGuide("don"));
  pickMandy?.addEventListener("click", () => setGuide("mandy"));

  const MARGIN_NOTES = [
    "Rough breathing (῾) is the left half of Heta; smooth breathing (᾿) is the right. Stupidité! A Frenchman has no need to mark a silent h — we simply write the h itself, say nothing, and forbid liaison when it suits our mood. « Les doigts dans le nez », as my Mémère used to say.",
    "Ah, the English — always inventing theological treaties between agapē and phileō when Saint John simply did not wish to repeat himself in the same paragraph. In France we call that style.",
    "Nobel names an explosive after Greek δύναμις in 1867, and suddenly Saint Paul is a demolition contractor. By that logic, the Greeks invented television because they had the prefix tēle-.",
    "In Luke 23:2, NA28 prints ἑαυτὸν where SBLGNT prints αὑτὸν — a tiny reflexive-pronoun variant caught automatically by kword’s edition diff.",
    "The top 313 words in the Greek New Testament account for roughly 80% of all word occurrences. Mounce’s 1,000 cards take you well past 90%.",
    "Greek σπλάγχνα (viscera/guts) is why the KJV speaks of ‘bowels of mercies’. The ancients felt compassion in the stomach — which, after English cooking, is entirely understandable.",
    "Type ‘logos’ or unaccented ‘λογος’ in the Lookup tab — it strips diacritics and matches polytonic λόγος automatically.",
  ];
  let mIdx = 0;
  document.getElementById("guideNext")?.addEventListener("click", () => {
    if (guideSpeech) guideSpeech.textContent = MARGIN_NOTES[mIdx % MARGIN_NOTES.length];
    mIdx++;
  });

  // --- Primary Tabs ---
  const tabs = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".panel");
  tabs.forEach((t) =>
    t.addEventListener("click", () => {
      const name = t.dataset.tab;
      tabs.forEach((x) => {
        const on = x === t;
        x.classList.toggle("active", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      panels.forEach((p) => p.classList.toggle("active", p.id === `panel-${name}`));
    })
  );

  // --- PANEL 1: KWORD WORD OF THE DAY ---
  const wotdSelect = document.getElementById("wotdSelect");
  const wotdView = document.getElementById("wotdView");

  function normForDiff(s) {
    return String(s || "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/[.,;·:“”"'()[\]]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function renderWotd(idx) {
    const entry = WOTD[idx];
    if (!entry || !wotdView) return;
    if (wotdSelect) wotdSelect.value = String(idx);

    let paradigmHtml = "";
    if (entry.declension) {
      const rows = Object.entries(entry.declension)
        .map(
          ([kase, forms]) =>
            `<tr><td>${esc(kase)}</td><td lang="grc">${esc(forms[0] || "—")}</td><td lang="grc">${esc(forms[1] || "—")}</td></tr>`
        )
        .join("");
      paradigmHtml = `
        <h3 style="font-size:1.05rem;margin:1.25rem 0 .35rem">Declension Paradigm</h3>
        <table class="paradigm-table">
          <thead><tr><th>Case</th><th>Singular</th><th>Plural</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    }

    const passagesHtml = (entry.passages || [])
      .map((p) => {
        const t = p.texts || {};
        const showSbl = t.sblgnt && normForDiff(t.sblgnt) !== normForDiff(t.na28);
        return `
          <div class="passage-block">
            <p class="passage-ref">${esc(p.reference)}</p>
            ${t.na28 ? `<p class="edition-row"><span class="edition-lbl">NA28</span> <span lang="grc">${esc(t.na28)}</span></p>` : ""}
            ${showSbl ? `<p class="edition-row"><span class="edition-lbl">SBLGNT diff</span> <span lang="grc">${esc(t.sblgnt)}</span></p>` : ""}
            ${t.clementine ? `<p class="edition-row"><span class="edition-lbl">Vulgate</span> <em lang="la">${esc(t.clementine)}</em></p>` : ""}
            ${t.kjv ? `<p class="edition-row"><span class="edition-lbl">KJV</span> ${esc(t.kjv)}</p>` : ""}
            ${t.rsvce ? `<p class="edition-row"><span class="edition-lbl">RSV-CE</span> ${esc(t.rsvce)}</p>` : ""}
          </div>`;
      })
      .join("");

    wotdView.innerHTML = `
      <h2 class="wotd-lemma" lang="grc">${esc(entry.lemma)}</h2>
      <p class="wotd-meta">
        <strong>G${esc(entry.strongs)}</strong> · <em>${esc(entry.transliteration)}</em> · ${esc(entry.partOfSpeech)} ·
        ${esc(entry.occurrences)}× in the Greek NT
        ${entry.recoveredDate ? ` · kword archive ${esc(entry.recoveredDate)}` : ""}
      </p>
      <p class="wotd-gloss">${esc(entry.gloss)}</p>
      ${paradigmHtml}
      ${passagesHtml}
    `;
  }

  if (wotdSelect && WOTD.length) {
    wotdSelect.innerHTML = WOTD.map(
      (w, i) => `<option value="${i}">G${w.strongs} — ${w.lemma} (${w.transliteration})</option>`
    ).join("");
    const dayIdx = Math.floor(Date.now() / 86400000) % WOTD.length;
    renderWotd(dayIdx);
    wotdSelect.addEventListener("change", () => renderWotd(Number(wotdSelect.value)));
    document.getElementById("wotdToday")?.addEventListener("click", () => renderWotd(dayIdx));
    document.getElementById("wotdRandom")?.addEventListener("click", () => {
      renderWotd(Math.floor(Math.random() * WOTD.length));
    });
  }

  // --- PANEL 2: MOUNCE 1,000-CARD TRAINER ---
  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }
  let progress = loadProgress();
  function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    updateProgressBar();
  }
  function cardStatus(c) {
    const rec = progress[c.strongs];
    if (!rec) return "unseen";
    return rec.streak >= 2 ? "known" : "learning";
  }
  function recordAnswer(c, right) {
    const rec = progress[c.strongs] || { streak: 0, seen: 0, right: 0 };
    rec.seen += 1;
    if (right) {
      rec.right += 1;
      rec.streak += 1;
    } else {
      rec.streak = 0;
    }
    progress[c.strongs] = rec;
    saveProgress();
  }

  function updateProgressBar() {
    let known = 0, learning = 0;
    for (const c of MOUNCE) {
      const st = cardStatus(c);
      if (st === "known") known++;
      else if (st === "learning") learning++;
    }
    const unseen = MOUNCE.length - known - learning;
    const txt = document.getElementById("progressText");
    if (txt) txt.textContent = `Mounce deck (${MOUNCE.length} cards): ${known} known · ${learning} learning · ${unseen} unseen`;
    const kEl = document.getElementById("segKnown");
    const lEl = document.getElementById("segLearning");
    if (kEl) kEl.style.width = `${(known / (MOUNCE.length || 1)) * 100}%`;
    if (lEl) lEl.style.width = `${(learning / (MOUNCE.length || 1)) * 100}%`;
  }
  updateProgressBar();

  // Populate block selects
  function fillBlocks(sel) {
    if (!sel) return;
    const opts = [`<option value="all">All ${MOUNCE.length} cards</option>`];
    for (let i = 0; i < MOUNCE.length; i += 100) {
      const end = Math.min(i + 100, MOUNCE.length);
      opts.push(`<option value="${i}-${end}">Cards ${i + 1}–${end}</option>`);
    }
    sel.innerHTML = opts.join("");
  }
  fillBlocks(document.getElementById("quizBlock"));
  fillBlocks(document.getElementById("flashBlock"));

  function sliceBlock(val) {
    if (!val || val === "all") return MOUNCE.slice();
    const [a, b] = val.split("-").map(Number);
    return MOUNCE.slice(a, b);
  }

  // Subtabs
  const subBtns = document.querySelectorAll("[data-subtab]");
  subBtns.forEach((b) =>
    b.addEventListener("click", () => {
      const target = b.dataset.subtab;
      subBtns.forEach((x) => x.classList.toggle("active", x === b));
      ["quiz", "flash", "lookup"].forEach((id) => {
        const el = document.getElementById(`sub-${id}`);
        if (el) el.hidden = id !== target;
      });
      if (target === "lookup") renderLookup();
    })
  );

  // Quiz logic
  let qDeck = [], qIdx = 0, qScore = 0, qMissed = [], qAnswered = false, qDir = "gr-en";
  const quizSession = document.getElementById("quizSession");
  const quizSummary = document.getElementById("quizSummary");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizNext = document.getElementById("quizNext");

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startQuiz() {
    qDir = document.getElementById("quizDir")?.value || "gr-en";
    const pool = sliceBlock(document.getElementById("quizBlock")?.value);
    const flt = document.getElementById("quizFilter")?.value || "mix";
    const count = Number(document.getElementById("quizCount")?.value || 20);
    let filtered = pool.filter((c) => (flt === "mix" ? true : cardStatus(c) === flt));
    if (!filtered.length) filtered = pool;
    qDeck = shuffle(filtered).slice(0, Math.min(count, filtered.length));
    qIdx = 0; qScore = 0; qMissed = [];
    if (quizSummary) quizSummary.hidden = true;
    if (quizSession) quizSession.hidden = false;
    showQuestion();
  }

  function showQuestion() {
    const card = qDeck[qIdx];
    if (!card) return finishQuiz();
    qAnswered = false;
    if (quizNext) quizNext.hidden = true;
    if (quizFeedback) quizFeedback.textContent = "";
    document.getElementById("quizMeta").textContent = `Question ${qIdx + 1} of ${qDeck.length} · Score ${qScore}`;
    const promptEl = document.getElementById("quizPrompt");
    const lblEl = document.getElementById("quizPromptLabel");
    const subEl = document.getElementById("quizCardSub");
    if (qDir === "gr-en") {
      lblEl.textContent = "What does this Greek word mean?";
      promptEl.textContent = card.lexeme;
      promptEl.className = "quiz-prompt grc";
      subEl.textContent = `${card.art && card.art !== "--" ? card.art + " · " : ""}G${card.strongs} · ${card.frequency}× in NT`;
    } else {
      lblEl.textContent = "Pick the matching Greek lemma:";
      promptEl.textContent = card.gloss_en;
      promptEl.className = "quiz-prompt";
      subEl.textContent = `${card.frequency}× in NT`;
    }
    const distractors = shuffle(MOUNCE.filter((x) => x.strongs !== card.strongs && x.gloss_en !== card.gloss_en)).slice(0, 3);
    const choices = shuffle([card, ...distractors]);
    quizOptions.innerHTML = choices
      .map(
        (ch, i) =>
          `<button class="quiz-opt ${qDir === "en-gr" ? "grc" : ""}" data-strongs="${ch.strongs}" type="button"><span style="color:var(--fg-faint);margin-right:.45rem">${i + 1}.</span>${esc(qDir === "gr-en" ? ch.gloss_en : ch.lexeme)}</button>`
      )
      .join("");
  }

  function pickAnswer(btn) {
    if (qAnswered) return;
    qAnswered = true;
    const card = qDeck[qIdx];
    const picked = Number(btn.dataset.strongs);
    const right = picked === card.strongs;
    recordAnswer(card, right);
    quizOptions.querySelectorAll(".quiz-opt").forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.strongs) === card.strongs) b.classList.add("correct");
      else if (b === btn && !right) b.classList.add("wrong");
    });
    if (right) {
      qScore++;
      quizFeedback.innerHTML = `<strong style="color:var(--sage)">Correct.</strong> <span lang="grc">${esc(card.lexeme)}</span> — ${esc(card.gloss_en)}`;
    } else {
      qMissed.push(card);
      quizFeedback.innerHTML = `<strong style="color:var(--rust)">Not quite.</strong> <span lang="grc">${esc(card.lexeme)}</span> means “${esc(card.gloss_en)}” (G${card.strongs}).`;
    }
    if (quizNext) quizNext.hidden = false;
  }

  function finishQuiz() {
    if (quizSession) quizSession.hidden = true;
    if (quizSummary) quizSummary.hidden = false;
    document.getElementById("quizSummaryText").textContent = `Finished: ${qScore} / ${qDeck.length} correct (${Math.round((qScore / (qDeck.length || 1)) * 100)}%).`;
    const missedEl = document.getElementById("quizMissed");
    missedEl.innerHTML = qMissed.length
      ? qMissed.map((c) => `<li><strong lang="grc">${esc(c.lexeme)}</strong> — ${esc(c.gloss_en)} (G${c.strongs})</li>`).join("")
      : "<li>Clean sweep — nothing missed.</li>";
  }

  document.getElementById("quizStart")?.addEventListener("click", startQuiz);
  document.getElementById("quizAgain")?.addEventListener("click", startQuiz);
  document.getElementById("quizQuit")?.addEventListener("click", finishQuiz);
  quizNext?.addEventListener("click", () => { qIdx++; showQuestion(); });
  quizOptions?.addEventListener("click", (ev) => {
    const b = ev.target.closest(".quiz-opt");
    if (b) pickAnswer(b);
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA" || ev.target.tagName === "SELECT") return;
    if (quizSession && !quizSession.hidden) {
      if (["1", "2", "3", "4"].includes(ev.key) && !qAnswered) {
        const btn = quizOptions.querySelectorAll(".quiz-opt")[Number(ev.key) - 1];
        if (btn) pickAnswer(btn);
      } else if (ev.key === "Enter" && qAnswered) {
        qIdx++; showQuestion();
      }
    }
  });

  // Flashcards
  let fDeck = [], fIdx = 0;
  function loadFlash() {
    fDeck = shuffle(sliceBlock(document.getElementById("flashBlock")?.value));
    fIdx = 0;
    showFlash();
  }
  function showFlash() {
    const c = fDeck[fIdx];
    if (!c) return;
    document.getElementById("flashMeta").textContent = `Card ${fIdx + 1} of ${fDeck.length} · G${c.strongs} · ${c.frequency}× in NT · ${cardStatus(c)}`;
    document.getElementById("flashFront").textContent = c.lexeme;
    const back = document.getElementById("flashBack");
    back.textContent = c.gloss_en;
    back.hidden = true;
  }
  function flipFlash() {
    const back = document.getElementById("flashBack");
    if (back) back.hidden = !back.hidden;
  }
  document.getElementById("flashLoad")?.addEventListener("click", loadFlash);
  document.getElementById("flashCard")?.addEventListener("click", flipFlash);
  document.getElementById("flashFlip")?.addEventListener("click", flipFlash);
  document.getElementById("flashKnow")?.addEventListener("click", () => {
    if (fDeck[fIdx]) recordAnswer(fDeck[fIdx], true);
    fIdx = (fIdx + 1) % (fDeck.length || 1);
    showFlash();
  });
  document.getElementById("flashStill")?.addEventListener("click", () => {
    if (fDeck[fIdx]) recordAnswer(fDeck[fIdx], false);
    fIdx = (fIdx + 1) % (fDeck.length || 1);
    showFlash();
  });
  document.getElementById("flashSkip")?.addEventListener("click", () => {
    fIdx = (fIdx + 1) % (fDeck.length || 1);
    showFlash();
  });
  loadFlash();

  // Accent-Insensitive Lookup
  const lookupInput = document.getElementById("lookupInput");
  const lookupSort = document.getElementById("lookupSort");
  const lookupList = document.getElementById("lookupList");
  const lookupSummary = document.getElementById("lookupSummary");

  const indexedMounce = MOUNCE.map((c, idx) => ({
    ...c,
    _idx: idx + 1,
    _key: `${stripGreek(c.lexeme)} ${toLatin(c.lexeme)} g${c.strongs} ${c.strongs} ${c.gloss_en.toLowerCase()}`,
  }));

  function renderLookup() {
    if (!lookupList) return;
    const q = stripGreek(lookupInput?.value || "").trim();
    const sortMode = lookupSort?.value || "freq";
    let hits = q ? indexedMounce.filter((c) => c._key.includes(q)) : indexedMounce.slice();
    hits.sort((a, b) => (sortMode === "freq" ? b.frequency - a.frequency : a._idx - b._idx));
    const shown = hits.slice(0, 80);
    if (lookupSummary) {
      lookupSummary.textContent = `Showing ${shown.length} of ${hits.length} matching Mounce cards (accent-insensitive).`;
    }
    lookupList.innerHTML = shown
      .map(
        (c) => `
        <div class="lookup-row">
          <span class="lookup-num">G${c.strongs}</span>
          <strong lang="grc">${esc(c.lexeme)}</strong>
          <span>${esc(c.gloss_en)}</span>
          <span class="lookup-num" style="text-align:right">${c.frequency}× · ${cardStatus(c)}</span>
        </div>`
      )
      .join("");
  }

  lookupInput?.addEventListener("input", renderLookup);
  lookupSort?.addEventListener("change", renderLookup);
  document.getElementById("exportProgress")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "koine-mounce-progress.json";
    a.click();
  });

  // --- PANEL 4: BETA-CODE -> POLYTONIC UNICODE SCRATCHPAD ---
  const betaInput = document.getElementById("betaInput");
  const betaOut = document.getElementById("betaOut");
  const betaStripped = document.getElementById("betaStripped");

  const BETA_MAP = {
    a: "α", b: "β", g: "γ", d: "δ", e: "ε", z: "ζ", h: "η", q: "θ",
    i: "ι", k: "κ", l: "λ", m: "μ", n: "ν", c: "ξ", o: "ο", p: "π",
    r: "ρ", s: "σ", t: "τ", u: "υ", f: "φ", x: "χ", y: "ψ", w: "ω",
  };
  const COMBINING = {
    ")": "\u0313", // smooth breathing
    "(": "\u0314", // rough breathing
    "/": "\u0301", // acute
    "\\": "\u0300", // grave
    "=": "\u0342", // circumflex
    "|": "\u0345", // iota subscript
  };

  function betaToUnicode(src) {
    let out = "";
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      const low = ch.toLowerCase();
      if (BETA_MAP[low]) {
        let g = BETA_MAP[low];
        if (ch !== low) g = g.toUpperCase();
        out += g;
      } else if (COMBINING[ch]) {
        out += COMBINING[ch];
      } else {
        out += ch;
      }
    }
    // Final sigma
    out = out.normalize("NFC").replace(/σ(?=$|[\s.,;·:!?])/g, "ς");
    return out;
  }

  function runBeta() {
    if (!betaInput || !betaOut || !betaStripped) return;
    const uni = betaToUnicode(betaInput.value);
    betaOut.textContent = uni;
    betaStripped.textContent = stripGreek(uni);
  }
  betaInput?.addEventListener("input", runBeta);
  runBeta();
})();
