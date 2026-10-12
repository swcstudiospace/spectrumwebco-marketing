// In-page geometry checks for the Ming room visual-QA harness, round 2.
// Runs inside the production-faithful shell (real header/footer/Hud/CSS).
// Interactive-element findings split into in-scope (inside #main, owned by
// this plan) and chrome (site header/footer/Hud, reported not fixed).
export function collectChecks() {
  const vw = window.innerWidth;
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  };
  const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const short = (el) => (el.innerText || el.textContent || "").trim().slice(0, 80).replace(/\s+/g, " ");

  const hScroll = {
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    pass: document.documentElement.scrollWidth <= window.innerWidth + 1,
  };

  const clipped = [];
  for (const el of document.querySelectorAll("p,h1,h2,h3,button,a,span,li,strong")) {
    // Screen-reader-only spans intentionally collapse to 1px; not clipping.
    if (el.closest(".visually-hidden")) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const over = window.getComputedStyle(el).overflowX;
    if (el.scrollWidth > el.clientWidth + 2 && over !== "visible" && clipped.length < 30) {
      clipped.push({ tag: el.tagName.toLowerCase(), text: short(el), sw: el.scrollWidth, cw: el.clientWidth });
    }
  }
  const header = document.querySelector(".site-header");
  const headerH = header ? Math.round(header.getBoundingClientRect().height) : null;
  const main = document.querySelector("#main") || document.querySelector("main");
  const contentW = main ? Math.round(main.getBoundingClientRect().width) : null;

  const videos = [...document.querySelectorAll("video")];
  const mainVideo = document.querySelector('video[aria-label^="Video of"], video[aria-label^="The slide"]') || videos[0] || null;
  const videoRect = mainVideo ? rectOf(mainVideo) : null;
  const stageW = mainVideo ? Math.round(mainVideo.getBoundingClientRect().width) : null;
  const faceFrac = window.__FACE_RECT__ || null;
  const faceRect =
    mainVideo && faceFrac
      ? { x: videoRect.x + videoRect.w * faceFrac.x, y: videoRect.y + videoRect.h * faceFrac.y, w: videoRect.w * faceFrac.w, h: videoRect.h * faceFrac.h }
      : null;
  // Protected face band: central 40% of the stage width (the spec).
  const band =
    mainVideo != null
      ? { x: videoRect.x + videoRect.w * 0.3, y: videoRect.y, w: videoRect.w * 0.4, h: videoRect.h }
      : null;

  // Floating overlays vs the protected band. Only PiP video and the call bar
  // are excluded; the floating deck and BrandFrame must clear the band.
  const bandHits = [];
  if (mainVideo && band) {
    const pip = videos.filter((v) => v !== mainVideo);
    const deck = document.querySelector('section[aria-label^="Deck beside"]');
    const logoImg = document.querySelector('img[src*="logo.png"]');
    const brand = logoImg ? logoImg.closest("div") : null;
    const callbar = [...document.querySelectorAll("button")].find((b) => /^(leave|mute|unmute|camera off|)$/i.test((b.textContent || "").trim()))?.parentElement ?? null;
    const excluded = new Set([mainVideo, ...pip, ...(callbar ? [callbar, ...callbar.querySelectorAll("*")] : [])]);
    for (const [name, el] of [["deck", deck], ["brand", brand]]) {
      if (!el || excluded.has(el)) continue;
      if (window.getComputedStyle(el).position !== "absolute") continue;
      const r = rectOf(el);
      if (r.width <= 0 || r.height <= 0) continue;
      if (hits(r, band)) bandHits.push({ element: name, text: short(el), rect: r });
    }
  }

  // Legacy overlap sweep (face rect vs other absolute overlays), kept for the record.
  const overlayHits = [];
  const videoHits = [];
  if (mainVideo && faceRect && videoRect) {
    const ancestors = new Set();
    let node = mainVideo.parentElement;
    while (node) {
      ancestors.add(node);
      node = node.parentElement;
    }
    const videoSet = new Set([mainVideo, ...videos, ...document.querySelectorAll("audio")]);
    for (const el of document.querySelectorAll("*")) {
      if (videoSet.has(el) || ancestors.has(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const pos = window.getComputedStyle(el).position;
      if (pos === "absolute" || pos === "fixed") {
        if (hits(r, faceRect) && overlayHits.length < 20) {
          overlayHits.push({ tag: el.tagName.toLowerCase(), text: short(el), rect: r });
        }
      }
    }
  }

  const inScopeTargets = [];
  const chromeTargets = [];
  if (vw <= 768) {
    for (const el of document.querySelectorAll("button,a")) {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (r.width < 44 || r.height < 44) {
        const item = { tag: el.tagName.toLowerCase(), text: short(el), w: Math.round(r.width), h: Math.round(r.height) };
        if (main && main.contains(el)) {
          if (inScopeTargets.length < 30) inScopeTargets.push(item);
        } else if (chromeTargets.length < 30) {
          chromeTargets.push(item);
        }
      }
    }
  }

  const focusChecks = [];
  const controls = [...document.querySelectorAll("#main button")].filter(
    (b) => !b.disabled && /join|leave|mute|camera|chapter|hide|previous|next/i.test(b.textContent || ""),
  );
  for (const btn of controls.slice(0, 4)) {
    btn.focus({ focusVisible: true, preventScroll: true });
    const cs = window.getComputedStyle(btn);
    focusChecks.push({
      text: short(btn),
      focusVisible: btn.matches(":focus-visible"),
      outlineStyle: cs.outlineStyle,
      outlineWidth: cs.outlineWidth,
      boxShadow: cs.boxShadow === "none" ? "none" : "present",
    });
  }
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();

  const deck = document.querySelector('section[aria-label^="Deck beside"]');
  const deckInfo = deck
    ? {
        title: deck.querySelector("p") ? (deck.querySelector("p").textContent || "").trim().slice(0, 80) : "",
        counter: (deck.innerText.match(/\d+\s*\/\s*\d+/) || [""])[0],
        floating: window.getComputedStyle(deck).position === "absolute",
      }
    : null;
  // Deck controls must sit inside the card's visible area, never below the
  // body scroller's fold.
  const deckRect = deck ? rectOf(deck) : null;
  const deckControls = deck
    ? [...deck.querySelectorAll("button")].map((b) => {
        const r = rectOf(b);
        return {
          text: short(b),
          inside: r.y >= deckRect.y - 1 && r.y + r.h <= deckRect.y + deckRect.h + 1 && r.w > 0 && r.h > 0,
          w: Math.round(r.w),
          h: Math.round(r.h),
        };
      })
    : [];

  const sticky = [...document.querySelectorAll("#main div")].find((d) => window.getComputedStyle(d).position === "sticky") || null;
  const stickyInfo = sticky
    ? { top: window.getComputedStyle(sticky).top, rect: rectOf(sticky), zIndex: window.getComputedStyle(sticky).zIndex }
    : null;

  const roomContainer = [...document.querySelectorAll("#main div")].find((d) => d.querySelector(":scope > p[role='status']")) || null;
  const scrollMargin = roomContainer ? window.getComputedStyle(roomContainer).scrollMarginTop : null;

  const compact = document.querySelector('section[data-compact="true"]');
  const chapterPresent = document.body.innerText.includes("Chapter on this page");
  const chapterFrame = document.querySelector('iframe[title^="Chapter deck:"]');
  const genuiUsed = window.__GENUI_USED__ === true;

  return {
    hScroll,
    clipped,
    headerH,
    contentW,
    stageW,
    videoPresent: videos.length,
    videoRect,
    faceRect,
    band,
    bandHits,
    overlayHits,
    videoHits,
    inScopeTargets,
    chromeTargets,
    smallTargets: inScopeTargets,
    focusChecks,
    deck: deckInfo,
    deckControls,
    sticky: stickyInfo,
    scrollMargin,
    compact: compact ? compact.innerText.trim().slice(0, 120).replace(/\s+/g, " ") : null,
    chapterPresent,
    chapterTitle: chapterFrame ? chapterFrame.getAttribute("title") : null,
    genuiUsed,
  };
}
