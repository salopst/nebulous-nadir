/**
 * Zero-dependency native `<dialog>` photo lightbox for Astro sites.
 *
 * Features:
 * - Click any photo in a `.photo-grid`, `[data-photo-lightbox]`, or `.app-prose img`
 * - Carousel navigation across sibling photos (arrows, keyboard ←/→, swipe)
 * - Wheel, pinch, and toolbar zoom + drag-to-pan when zoomed
 * - Caption from `data-caption`, `<figcaption>`, or `alt`
 * - Initially hidden EXIF drawer toggled via toolbar "Info" button or `i` key
 *   (only shown when the active photo carries `data-exif`)
 */

export interface LightboxExif {
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutter?: string;
  iso?: string;
  takenAt?: string;
  dimensions?: string;
}

export interface LightboxOptions {
  /** Extra CSS selector for clickable photo triggers or images. */
  selector?: string;
}

interface Slide {
  el: HTMLElement;
  src: string;
  alt: string;
  caption: string;
  exif?: LightboxExif;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

const EXIF_LABELS: Array<[keyof LightboxExif, string]> = [
  ["camera", "Camera"],
  ["lens", "Lens"],
  ["focalLength", "Focal length"],
  ["aperture", "Aperture"],
  ["shutter", "Shutter"],
  ["iso", "ISO"],
  ["takenAt", "Taken"],
  ["dimensions", "Dimensions"],
];

let dialog: HTMLDialogElement | undefined;
let stage: HTMLElement;
let mediaWrap: HTMLElement;
let imgEl: HTMLImageElement;
let counterEl: HTMLOutputElement;
let captionEl: HTMLElement;
let prevBtn: HTMLButtonElement;
let nextBtn: HTMLButtonElement;
let infoBtn: HTMLButtonElement;
let zoomBtn: HTMLButtonElement;
let exifDrawer: HTMLElement;
let exifList: HTMLDListElement;

let slides: Slide[] = [];
let activeIndex = 0;
let exifOpen = false;
let scale = 1;
let tx = 0;
let ty = 0;
let initialized = false;

/** Pick the highest-resolution URL from an <img>'s srcset, falling back to currentSrc/src. */
function bestImageUrl(img: HTMLImageElement): string {
  const srcset = img.getAttribute("srcset");
  if (srcset) {
    let bestUrl = "";
    let bestScore = -1;
    for (const part of srcset.split(",")) {
      const tokens = part.trim().split(/\s+/);
      if (!tokens[0]) continue;
      const desc = tokens[1] ?? "";
      const score = desc.endsWith("w")
        ? parseFloat(desc)
        : desc.endsWith("x")
          ? parseFloat(desc) * 1000
          : 0;
      if (score >= bestScore) {
        bestScore = score;
        bestUrl = tokens[0];
      }
    }
    if (bestUrl) return bestUrl;
  }
  return img.currentSrc || img.src;
}

function parseExif(raw: string | null | undefined): LightboxExif | undefined {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw) as LightboxExif;
    if (
      parsed &&
      typeof parsed === "object" &&
      Object.keys(parsed).length > 0
    ) {
      return parsed;
    }
  } catch {
    // Ignore malformed attribute
  }
  return undefined;
}

function isLightboxableImg(img: HTMLImageElement): boolean {
  if (img.hasAttribute("data-no-lightbox")) return false;
  if (img.closest("[data-no-lightbox], .diagram")) return false;
  // Skip tiny decorative icons unless explicitly opted in.
  const rect = img.getBoundingClientRect();
  if (
    !img.closest("[data-photo-lightbox], [data-photo-grid]") &&
    rect.width > 0 &&
    rect.width < 64 &&
    rect.height < 64
  ) {
    return false;
  }
  // Skip images inside non-lightbox links (e.g. badges or external anchor images).
  const anchor = img.closest("a");
  if (anchor && !anchor.hasAttribute("data-photo-lightbox")) return false;
  return true;
}

function slideFromElement(el: HTMLElement): Slide | undefined {
  const img =
    el instanceof HTMLImageElement
      ? el
      : el.querySelector<HTMLImageElement>("img");
  if (!img) return undefined;

  const anchor = el.closest<HTMLAnchorElement>("a[data-photo-lightbox]");
  const src =
    el.dataset.lightboxSrc ||
    anchor?.getAttribute("href") ||
    img.dataset.lightboxSrc ||
    bestImageUrl(img);
  if (!src) return undefined;

  const fig = el.closest("figure");
  const figCaption = fig?.matches(".pg-item, :not(.photo-gallery)")
    ? fig.querySelector(":scope > figcaption")?.textContent?.trim()
    : undefined;
  const alt = img.alt?.trim() ?? "";
  const caption =
    el.dataset.caption ||
    anchor?.dataset.caption ||
    img.dataset.caption ||
    figCaption ||
    alt;

  const exif =
    parseExif(el.dataset.exif) ||
    parseExif(anchor?.dataset.exif) ||
    parseExif(img.dataset.exif);

  return { el, src, alt, caption, exif };
}

function collectGroup(trigger: HTMLElement): { list: Slide[]; index: number } {
  const explicitGroup =
    trigger.dataset.galleryGroup ||
    trigger.closest<HTMLElement>("[data-gallery-group]")?.dataset.galleryGroup;
  let candidates: HTMLElement[];

  if (explicitGroup) {
    const groupNodes = [
      ...document.querySelectorAll<HTMLElement>(
        `[data-gallery-group="${CSS.escape(explicitGroup)}"]`
      ),
    ];
    const anchors = groupNodes.flatMap(g => [
      ...g.querySelectorAll<HTMLElement>("[data-photo-lightbox]"),
    ]);
    const imgs = groupNodes.flatMap(g =>
      [...g.querySelectorAll<HTMLImageElement>("img")].filter(
        img => isLightboxableImg(img) && !img.closest("[data-photo-lightbox]")
      )
    );
    candidates = [...anchors, ...imgs].sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    );
  } else {
    const scope =
      trigger.closest<HTMLElement>("[data-photo-grid], article, main") ??
      document.body;
    const anchors = [
      ...scope.querySelectorAll<HTMLElement>("[data-photo-lightbox]"),
    ];
    const imgs = [...scope.querySelectorAll<HTMLImageElement>("img")].filter(
      img => isLightboxableImg(img) && !img.closest("[data-photo-lightbox]")
    );
    // Preserve document order across mixed standalone images and gallery grids.
    candidates = [...anchors, ...imgs].sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    );
  }

  const list: Slide[] = [];
  let index = 0;
  const triggerAnchor = trigger.closest<HTMLElement>("[data-photo-lightbox]");
  const targetNode = triggerAnchor ?? trigger;

  for (const el of candidates) {
    const slide = slideFromElement(el);
    if (!slide) continue;
    if (
      el === targetNode ||
      el.contains(targetNode) ||
      targetNode.contains(el)
    ) {
      index = list.length;
    }
    list.push(slide);
  }

  if (list.length === 0) {
    const single = slideFromElement(targetNode);
    if (single) return { list: [single], index: 0 };
  }
  return { list, index };
}

function clampPan() {
  if (scale <= 1.001) {
    tx = 0;
    ty = 0;
    return;
  }
  const baseW = imgEl.clientWidth;
  const baseH = imgEl.clientHeight;
  if (baseW === 0 || baseH === 0) return;
  const maxX = Math.max(0, (baseW * scale - stage.clientWidth) / 2 + 80);
  const maxY = Math.max(0, (baseH * scale - stage.clientHeight) / 2 + 80);
  tx = Math.min(maxX, Math.max(-maxX, tx));
  ty = Math.min(maxY, Math.max(-maxY, ty));
}

function applyTransform() {
  if (scale <= 1.001) {
    scale = 1;
    tx = 0;
    ty = 0;
  } else {
    clampPan();
  }
  mediaWrap.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
  stage.toggleAttribute("data-zoomed", scale > 1);
  zoomBtn.textContent = scale > 1 ? `${Math.round(scale * 100)}%` : "100%";
  zoomBtn.setAttribute("aria-pressed", String(scale > 1));
}

function resetZoom() {
  scale = 1;
  tx = 0;
  ty = 0;
  applyTransform();
}

function zoomBy(
  factor: number,
  cx = stage.clientWidth / 2,
  cy = stage.clientHeight / 2
) {
  const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * factor));
  if (next === scale) return;
  const k = next / scale;
  const ox = cx - stage.clientWidth / 2;
  const oy = cy - stage.clientHeight / 2;
  tx = ox - (ox - tx) * k;
  ty = oy - (oy - ty) * k;
  scale = next;
  applyTransform();
}

function setExifVisible(visible: boolean) {
  const slide = slides[activeIndex];
  const hasExif = Boolean(slide?.exif);
  exifOpen = hasExif && visible;
  exifDrawer.hidden = !exifOpen;
  infoBtn.hidden = !hasExif;
  infoBtn.setAttribute("aria-expanded", String(exifOpen));
}

function renderExif(exif?: LightboxExif) {
  exifList.replaceChildren();
  if (!exif) return;
  for (const [key, label] of EXIF_LABELS) {
    const val = exif[key];
    if (!val) continue;
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = val;
    exifList.append(dt, dd);
  }
}

function showSlide(nextIdx: number) {
  if (slides.length === 0) return;
  activeIndex = ((nextIdx % slides.length) + slides.length) % slides.length;
  const slide = slides[activeIndex];

  resetZoom();
  imgEl.src = slide.src;
  imgEl.alt = slide.alt;
  captionEl.textContent = slide.caption;
  captionEl.hidden = !slide.caption;

  const multi = slides.length > 1;
  counterEl.textContent = multi ? `${activeIndex + 1} / ${slides.length}` : "";
  counterEl.hidden = !multi;
  prevBtn.hidden = !multi;
  nextBtn.hidden = !multi;

  renderExif(slide.exif);
  // Keep EXIF panel initially hidden; if user already opened it and next photo lacks EXIF, close cleanly.
  setExifVisible(exifOpen && Boolean(slide.exif));
}

function buildDialog() {
  dialog = document.createElement("dialog");
  dialog.className = "photo-lightbox";
  dialog.setAttribute("aria-label", "Photo viewer");
  dialog.innerHTML = `
    <div class="plb-bar" role="toolbar" aria-label="Photo controls">
      <output class="plb-counter" aria-live="polite"></output>
      <button type="button" data-act="zoom-out" aria-label="Zoom out" title="Zoom out (-)">−</button>
      <button type="button" data-act="zoom" aria-pressed="false" title="Toggle zoom / reset (0 or 1)">100%</button>
      <button type="button" data-act="zoom-in" aria-label="Zoom in" title="Zoom in (+)">+</button>
      <button type="button" data-act="info" aria-expanded="false" aria-controls="plb-exif" hidden title="Photo EXIF details (i)">Info</button>
      <button type="button" data-act="close" aria-label="Close photo viewer" title="Close (Esc)">✕</button>
    </div>
    <button type="button" class="plb-nav plb-prev" data-act="prev" aria-label="Previous photo" title="Previous (←)">‹</button>
    <div class="plb-stage">
      <div class="plb-media">
        <img class="plb-img" alt="" decoding="async" draggable="false" />
      </div>
    </div>
    <button type="button" class="plb-nav plb-next" data-act="next" aria-label="Next photo" title="Next (→)">›</button>
    <aside id="plb-exif" class="plb-exif" aria-label="Photo metadata" hidden>
      <h2 class="plb-exif-title">EXIF Metadata</h2>
      <dl class="plb-exif-list"></dl>
    </aside>
    <p class="plb-caption" hidden></p>
  `;
  document.body.append(dialog);

  stage = dialog.querySelector(".plb-stage")!;
  mediaWrap = dialog.querySelector(".plb-media")!;
  imgEl = dialog.querySelector(".plb-img")!;
  counterEl = dialog.querySelector(".plb-counter")!;
  captionEl = dialog.querySelector(".plb-caption")!;
  prevBtn = dialog.querySelector(".plb-prev")!;
  nextBtn = dialog.querySelector(".plb-next")!;
  infoBtn = dialog.querySelector('[data-act="info"]')!;
  zoomBtn = dialog.querySelector('[data-act="zoom"]')!;
  exifDrawer = dialog.querySelector(".plb-exif")!;
  exifList = dialog.querySelector(".plb-exif-list")!;

  // Track pointer drags so releasing a pan never closes the lightbox or resets zoom.
  const pts = new Map<number, { x: number; y: number }>();
  let pinchDist: number | undefined;
  let swipeStart: { x: number; y: number } | undefined;
  let downOnBackdrop = false;
  let pointerMoved = false;

  dialog.addEventListener("click", e => {
    const target = e.target as HTMLElement;
    const act = target.closest<HTMLElement>("[data-act]")?.dataset.act;
    if (act === "close") dialog!.close();
    else if (act === "prev") showSlide(activeIndex - 1);
    else if (act === "next") showSlide(activeIndex + 1);
    else if (act === "info") setExifVisible(!exifOpen);
    else if (act === "zoom-in") zoomBy(1.35);
    else if (act === "zoom-out") zoomBy(1 / 1.35);
    else if (act === "zoom") {
      if (scale > 1) resetZoom();
      else zoomBy(2.2);
    } else if (downOnBackdrop && !pointerMoved) {
      dialog!.close();
    }
    downOnBackdrop = false;
    pointerMoved = false;
  });

  imgEl.addEventListener("dblclick", e => {
    e.stopPropagation();
    if (scale > 1) {
      resetZoom();
    } else {
      const r = stage.getBoundingClientRect();
      zoomBy(2.2, e.clientX - r.left, e.clientY - r.top);
    }
  });

  stage.addEventListener(
    "wheel",
    e => {
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      zoomBy(
        Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025)),
        e.clientX - r.left,
        e.clientY - r.top
      );
    },
    { passive: false }
  );

  // Prevent native HTML5 image drag (critical in Firefox, which ignores -webkit-user-drag).
  stage.addEventListener("dragstart", e => e.preventDefault());
  imgEl.addEventListener("dragstart", e => e.preventDefault());

  stage.addEventListener("pointerdown", e => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    downOnBackdrop = e.target === stage || e.target === dialog;
    pointerMoved = false;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) {
      swipeStart = { x: e.clientX, y: e.clientY };
      if (scale > 1) {
        stage.toggleAttribute("data-dragging", true);
      }
    }
  });

  const onPointerMove = (e: PointerEvent) => {
    const prev = pts.get(e.pointerId);
    if (!prev) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (
      swipeStart &&
      Math.hypot(e.clientX - swipeStart.x, e.clientY - swipeStart.y) > 4
    ) {
      pointerMoved = true;
    }

    if (pts.size === 2) {
      swipeStart = undefined;
      pointerMoved = true;
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = stage.getBoundingClientRect();
      const cx = (a.x + b.x) / 2 - r.left;
      const cy = (a.y + b.y) / 2 - r.top;
      if (pinchDist && pinchDist > 0) zoomBy(d / pinchDist, cx, cy);
      pinchDist = d;
      return;
    }

    if (scale > 1) {
      tx += e.clientX - prev.x;
      ty += e.clientY - prev.y;
      applyTransform();
    }
  };

  const endPointer = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return;
    if (pts.size === 1 && scale === 1 && swipeStart && slides.length > 1) {
      const dx = e.clientX - swipeStart.x;
      const dy = e.clientY - swipeStart.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        showSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    }
    pts.delete(e.pointerId);
    if (pts.size < 2) pinchDist = undefined;
    if (pts.size === 0) {
      swipeStart = undefined;
      stage.removeAttribute("data-dragging");
    }
  };
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);

  dialog.addEventListener("keydown", e => {
    if (
      e.target instanceof HTMLButtonElement &&
      (e.key === "Enter" || e.key === " ")
    ) {
      return;
    }
    const panStep = 90;
    if (scale > 1 && e.key === "ArrowLeft") {
      e.preventDefault();
      tx += panStep;
      applyTransform();
    } else if (scale > 1 && e.key === "ArrowRight") {
      e.preventDefault();
      tx -= panStep;
      applyTransform();
    } else if (scale > 1 && e.key === "ArrowUp") {
      e.preventDefault();
      ty += panStep;
      applyTransform();
    } else if (scale > 1 && e.key === "ArrowDown") {
      e.preventDefault();
      ty -= panStep;
      applyTransform();
    } else if (e.key === "ArrowLeft" && slides.length > 1) {
      e.preventDefault();
      showSlide(activeIndex - 1);
    } else if (e.key === "ArrowRight" && slides.length > 1) {
      e.preventDefault();
      showSlide(activeIndex + 1);
    } else if (e.key === "i" || e.key === "I") {
      if (slides[activeIndex]?.exif) {
        e.preventDefault();
        setExifVisible(!exifOpen);
      }
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomBy(1.3);
    } else if (e.key === "-") {
      e.preventDefault();
      zoomBy(0.75);
    } else if (e.key === "0") {
      e.preventDefault();
      resetZoom();
    } else if (e.key === "1") {
      e.preventDefault();
      if (scale > 1) resetZoom();
      else zoomBy(2.2);
    }
  });

  dialog.addEventListener("close", () => {
    // Always reset EXIF drawer to hidden on close so the next open starts clean.
    exifOpen = false;
    exifDrawer.hidden = true;
    infoBtn.setAttribute("aria-expanded", "false");
    resetZoom();
  });
}

export function openLightbox(trigger: HTMLElement) {
  const { list, index } = collectGroup(trigger);
  if (list.length === 0) return;
  if (!dialog) buildDialog();
  slides = list;
  exifOpen = false;
  showSlide(index);
  if (!dialog!.open) dialog!.showModal();
}

export function initLightbox(options: LightboxOptions = {}) {
  if (initialized) return;
  initialized = true;

  const extra = options.selector ? `, ${options.selector}` : "";
  const matchSelector = `[data-photo-lightbox], [data-photo-grid] img, .app-prose img${extra}`;

  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const anchor = target.closest<HTMLAnchorElement>("a[data-photo-lightbox]");
    if (anchor) {
      e.preventDefault();
      openLightbox(anchor);
      return;
    }

    const hit = target.closest<HTMLElement>(matchSelector);
    if (!hit) return;

    if (hit instanceof HTMLImageElement && !isLightboxableImg(hit)) return;
    openLightbox(hit);
  });
}
