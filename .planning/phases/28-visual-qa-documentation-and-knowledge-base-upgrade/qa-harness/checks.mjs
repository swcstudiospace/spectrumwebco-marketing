// In-page geometry checks for the Ming room visual-QA harness. Runs inside the
// page via page.evaluate; returns a JSON-serialisable report. No product code
// is involved: selectors are aria labels and text already in the DOM.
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
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const over = window.getComputedStyle(el).overflowX;
    if (el.scrollWidth > el.clientWidth + 2 && over !== "visible" && clipped.length < 30) {
      clipped.push({ tag: el.tagName.toLowerCase(), text: short(el), sw: el.scrollWidth, cw: el.clientWidth });
    }
  }

  const videos = [...document.querySelectorAll("video")];
  const main = document.querySelector('video[aria-label^="Video of"], video[aria-label^="The slide"]') || videos[0] || null;
  const videoRect = main ? rectOf(main) : null;
  const faceFrac = window.__FACE_RECT__ || null;
  const faceRect =
    main && faceFrac
      ? { x: videoRect.x + videoRect.w * faceFrac.x, y: videoRect.y + videoRect.h * faceFrac.y, w: videoRect.w * faceFrac.w, h: videoRect.h * faceFrac.h }
      : null;

  const overlayHits = [];
  const videoHits = [];
  if (main && faceRect && videoRect) {
    const ancestors = new Set();
    let node = main.parentElement;
    while (node) {
      ancestors.add(node);
      node = node.parentElement;
    }
    const videoSet = new Set([main, ...videos, ...document.querySelectorAll("audio")]);
    for (const el of document.querySelectorAll("*")) {
      if (videoSet.has(el) || ancestors.has(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const pos = window.getComputedStyle(el).position;
      if (pos === "absolute" || pos === "fixed") {
        if (hits(r, faceRect) && overlayHits.length < 20) {
          overlayHits.push({ tag: el.tagName.toLowerCase(), text: short(el), rect: r });
        }
      } else if (el.tagName !== "HTML" && el.tagName !== "BODY" && el.closest("section,aside,div") && videoHits.length < 20) {
        // Normal-flow element intersecting the video canvas (agenda, whiteboard,
        // transcript or call bar covering video would show up here).
        if (hits(r, videoRect) && !el.contains(main) && !main.contains(el)) {
          // Only leaf-ish blocks: skip containers that merely wrap the video.
          const wrapsVideo = el.querySelector("video") != null;
          if (!wrapsVideo) videoHits.push({ tag: el.tagName.toLowerCase(), text: short(el), rect: r });
        }
      }
    }
  }

  const smallTargets = [];
  if (vw <= 768) {
    for (const el of document.querySelectorAll("button,a")) {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if ((r.width < 44 || r.height < 44) && smallTargets.length < 30) {
        smallTargets.push({ tag: el.tagName.toLowerCase(), text: short(el), w: Math.round(r.width), h: Math.round(r.height) });
      }
    }
  }

  const focusChecks = [];
  const controls = [...document.querySelectorAll("button")].filter(
    (b) => !b.disabled && /join|leave|mute|camera|chapter|hide|previous|next/i.test(b.textContent || ""),
  );
  for (const btn of controls.slice(0, 4)) {
    btn.focus({ focusVisible: true });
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

  const chapterPresent = document.body.innerText.includes("Chapter on this page");
  const chapterFrame = document.querySelector('iframe[title^="Chapter deck:"]');
  const genuiUsed = window.__GENUI_USED__ === true;

  return {
    hScroll,
    clipped,
    videoPresent: videos.length,
    faceRect,
    overlayHits,
    videoHits,
    smallTargets,
    focusChecks,
    deck: deckInfo,
    chapterPresent,
    chapterTitle: chapterFrame ? chapterFrame.getAttribute("title") : null,
    genuiUsed,
  };
}
