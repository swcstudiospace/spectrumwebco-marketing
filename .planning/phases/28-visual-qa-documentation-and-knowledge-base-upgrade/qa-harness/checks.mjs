// In-page geometry checks for the Ming room visual-QA harness, phase 31.
// Runs inside the production-faithful shell (real header/footer/Hud/CSS).
// The room under test renders every element inside one stage
// (section[data-room-stage]) as frosted-glass zones (div[data-zone]); the
// draft notes below the room stay page content. Interactive-element findings
// split into in-scope (inside #main, owned by this plan) and chrome (site
// header/footer/Hud, reported not fixed).
//
// Key fields for the phase-31 sweep: `stage` (mode/presenting/rect),
// `zones` (every data-zone rect with its inside-the-stage flag),
// `zonesOutsideStage`, `flowHits` (room elements in page flow beside or
// below the stage), `band` + `bandHits` (face-band invariant with the
// presenting exemptions), `stripTop`/`stripSource`, `sheet` (below-face
// tops, left-zone sides, PiP intersection), `pip` (presence, live camera
// track, sheet/alert intersection), `alert` (96px cap, internal scroll),
// `callbar` (inside the viewport),
// `cornerControls` (44px narrow Close room / Cancel joining), `glass`
// (surface alpha 0.70, recomputed contrast ratios), `agendaLive` (one
// polite count line per cell), `pin` (sticky-root rule for the 600/1200px
// scrolled captures), `deck` (section[aria-label="Call deck"]), `frame`
// (chapter iframe >= 160px, allowlisted src), `pipClearance` (PiP
// intersects none of frame, iframe, shared slide, sheet),
// `captionFit`/`alertFit` (plates no wider than the stage, no clipped
// overflow, alert at most 96px and inside its slot; caption carries
// `tailVisible` for the last character), `glassOverflow` (wrapping
// [data-glass-control] nodes clipping vertically), `ariaControlsMissing`
// (aria-controls ids with no node in the DOM), `sheetToggles` (Show/Hide
// buttons in a sheet — sheets render bare) and `hiddenFocusables`
// (tabbables under .visually-hidden in the stage).
export function collectChecks() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  };
  const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const inside = (r, o, tol) =>
    r.x >= o.x - tol && r.y >= o.y - tol && r.x + r.w <= o.x + o.w + tol && r.y + r.h <= o.y + o.h + tol;
  const short = (el) => (el.innerText || el.textContent || "").trim().slice(0, 80).replace(/\s+/g, " ");
  const r2 = (n) => Math.round(n * 100) / 100;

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

  // Stage, root and mode. Without a session there is no stage; the zone
  // checks below report absence instead of failing.
  const root = document.querySelector("[data-room-root]");
  const stage = document.querySelector("[data-room-stage]");
  const stageRect = stage ? rectOf(stage) : null;
  const presenting = !!stage && stage.getAttribute("data-presenting") === "true";
  const stageInfo = stage
    ? {
        present: true,
        mode: stage.getAttribute("data-mode"),
        presenting,
        presentKind: stage.getAttribute("data-present"),
        label: stage.getAttribute("aria-label"),
        rect: stageRect,
        w: Math.round(stageRect.w),
        h: Math.round(stageRect.h),
      }
    : { present: false };
  const W = stageRect ? stageRect.w : 0;
  const H = stageRect ? stageRect.h : 0;

  // Every zone rect must sit inside the stage rect.
  const zoneEls = stage ? [...stage.querySelectorAll("[data-zone]")] : [];
  const zones = zoneEls.map((el) => {
    const r = rectOf(el);
    return {
      zone: el.getAttribute("data-zone"),
      rect: r,
      visible: r.w > 0 && r.h > 0,
      insideStage: stageRect ? inside(r, stageRect, 1) : null,
    };
  });
  const zonesOutsideStage = zones.filter((z) => z.visible && !z.insideStage).map((z) => z.zone);

  // Room elements in page flow beside or below the stage: while a session
  // exists nothing of the room may render outside the stage rect (the
  // visually-hidden status line is exempt; the draft notes live outside
  // [data-room-root] and are page content, not room flow).
  const flowHits = [];
  if (root && stageRect) {
    for (const el of root.querySelectorAll("*")) {
      if (el === stage || stage.contains(el)) continue;
      if (el.closest(".visually-hidden")) continue;
      const r = rectOf(el);
      if (r.w <= 0 || r.h <= 0) continue;
      if (inside(r, stageRect, 1)) continue;
      if (flowHits.length < 20) {
        flowHits.push({ tag: el.tagName.toLowerCase(), text: short(el), rect: r });
      }
    }
  }

  const byZone = {};
  for (const el of zoneEls) {
    const z = el.getAttribute("data-zone");
    (byZone[z] = byZone[z] || []).push(el);
  }
  const zoneRect = (z) => {
    for (const el of byZone[z] || []) {
      const r = rectOf(el);
      if (r.w > 0 && r.h > 0) return { el, r };
    }
    return null;
  };
  const alertZ = zoneRect("alert");
  const sheetZ = zoneRect("sheet");
  const captionZ = zoneRect("caption");
  const tabsZ = zoneRect("tabs");
  const callbarZ = zoneRect("callbar");
  const pipZ = zoneRect("pip");

  // Protected face band: central 40% of the stage width (the spec).
  const band = stageRect ? { x: stageRect.x + W * 0.3, y: stageRect.y, w: W * 0.4, h: H } : null;
  const faceSafeY = stageRect ? stageRect.y + Math.ceil(0.5 * H) : null;
  const sheetKind = !sheetZ || !stageRect ? null : sheetZ.r.y >= faceSafeY - 1 ? "below" : "side";
  // stripTop: the alert plate top while it shows, else the below-sheet top,
  // else the caption top, else the tab row top (checker rules a/b).
  let stripTop = null;
  let stripSource = null;
  if (alertZ) {
    stripTop = alertZ.r.y;
    stripSource = "alert";
  } else if (sheetZ && sheetKind === "below") {
    stripTop = sheetZ.r.y;
    stripSource = "sheet";
  } else if (captionZ) {
    stripTop = captionZ.r.y;
    stripSource = "caption";
  } else if (tabsZ) {
    stripTop = tabsZ.r.y;
    stripSource = "tabs";
  }

  // Band invariant: outside presenting, only the bottom-strip zones
  // (caption, alert, sheet, tab row, call bar) may cross the band, and none
  // may start above stripTop. While presenting the chapter frame, the PiP,
  // sheets and the alert plate are exempt (Ming is in the PiP).
  const bandHits = [];
  if (stageRect && band) {
    const EXEMPT = { frame: 1, pip: 1, sheet: 1, alert: 1 };
    const STRIP = { caption: 1, alert: 1, sheet: 1, tabs: 1, callbar: 1 };
    const aboveStrip = {
      x: band.x,
      y: stageRect.y,
      w: band.w,
      h: Math.max(0, (stripTop == null ? stageRect.y : stripTop) - stageRect.y),
    };
    for (const z of zones) {
      if (!z.visible) continue;
      if (presenting && EXEMPT[z.zone]) continue;
      if (STRIP[z.zone]) {
        if (stripTop != null && z.rect.y < stripTop - 1) {
          bandHits.push({ element: z.zone, why: "starts-above-strip", rect: z.rect });
        }
        continue;
      }
      if (aboveStrip.h > 0 && hits(z.rect, aboveStrip)) {
        bandHits.push({ element: z.zone, why: "crosses-band", rect: z.rect });
      }
    }
  }

  // PiP: mounted whenever presenting, always carrying Ming's camera track;
  // no sheet and no alert plate may intersect it.
  const pipVideo = document.querySelector('video[data-zone="pip"]');
  const pipTracks =
    pipVideo && pipVideo.srcObject
      ? pipVideo.srcObject.getTracks().map((t) => ({ kind: t.kind, live: t.readyState === "live" }))
      : null;
  const pip = {
    present: pipZ != null,
    rect: pipZ ? pipZ.r : null,
    videoPresent: pipVideo != null,
    liveCameraTrack: pipTracks ? pipTracks.some((t) => t.kind === "video" && t.live) : false,
    sheetHit: !!(pipZ && sheetZ && hits(pipZ.r, sheetZ.r)),
    alertHit: !!(pipZ && alertZ && hits(pipZ.r, alertZ.r)),
  };

  // Sheets: below sheets start at or below ceil(0.5H); side sheets stay in
  // the left zone (right edge at most 0.3W from the stage left).
  const sheet = sheetZ
    ? {
        present: true,
        kind: sheetKind,
        rect: sheetZ.r,
        faceOk: sheetKind === "below" ? sheetZ.r.y >= faceSafeY - 1 : null,
        leftOk: sheetKind === "side" ? sheetZ.r.x + sheetZ.r.w <= stageRect.x + 0.3 * W + 1 : null,
        pipHit: pip.sheetHit,
        scrollY: window.getComputedStyle(sheetZ.el).overflowY,
        scrollable: sheetZ.el.scrollHeight > sheetZ.el.clientHeight + 1,
      }
    : { present: false };

  // Alert plate: at most 96px tall with internal scroll, never on the PiP.
  const alert = alertZ
    ? {
        present: true,
        rect: alertZ.r,
        h: Math.round(alertZ.r.h),
        maxOk: alertZ.r.h <= 96 + 1,
        scrollY: window.getComputedStyle(alertZ.el).overflowY,
        scrolls:
          alertZ.el.scrollHeight > alertZ.el.clientHeight + 1
            ? ["auto", "scroll"].indexOf(window.getComputedStyle(alertZ.el).overflowY) !== -1
            : true,
        pipHit: pip.alertHit,
      }
    : { present: false };

  // Call bar: a labelled group inside the viewport right after join.
  const callbar = callbarZ
    ? {
        present: true,
        rect: callbarZ.r,
        insideViewport: callbarZ.r.y + callbarZ.r.h <= vh + 1,
        role: callbarZ.el.getAttribute("role"),
        label: callbarZ.el.getAttribute("aria-label"),
      }
    : { present: false };

  // Top-corner controls (Close room, Cancel joining): exactly 44px tall on
  // narrow viewports, wrapping to at most two lines inside their zone.
  const cornerControls = [...document.querySelectorAll("button")]
    .filter((b) => /^(close room|cancel joining)$/i.test((b.textContent || "").trim()))
    .map((b) => {
      const r = rectOf(b);
      return {
        text: (b.textContent || "").trim().replace(/\s+/g, " "),
        w: Math.round(r.w),
        h: Math.round(r.h),
        is44: Math.round(r.h) === 44,
      };
    });

  // Glass tokens: every surface carries the 0.70 tint; the contrast table is
  // recomputed over a white frame (worst case) from the token tint.
  const lum = (r, g, b) => {
    const f = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  const surfaces = stage ? [...stage.querySelectorAll("[data-glass-surface]")] : [];
  const alphas = [];
  for (const el of surfaces) {
    const bg = window.getComputedStyle(el).backgroundColor || "";
    const m = bg.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/);
    const a = m ? (m[4] == null ? 1 : parseFloat(m[4])) : null;
    if (a != null && alphas.indexOf(a) === -1) alphas.push(a);
  }
  // Tint rgba(15,10,31,0.70) composited over a white frame.
  const comp = [15, 10, 31].map((c) => Math.round(0.7 * c + 0.3 * 255));
  const surfL = lum(comp[0], comp[1], comp[2]);
  const glass = {
    surfaceCount: surfaces.length,
    alphas,
    alphaOk: surfaces.length > 0 && alphas.length === 1 && Math.abs(alphas[0] - 0.7) < 0.01,
    whiteOnSurface: r2(ratio(1, surfL)),
    lilacOnSurface: r2(ratio(lum(224, 213, 255), surfL)),
  };

  // The agenda polite count line keeps announcing whether its panel is
  // collapsed or its sheet is closed: exactly one per cell.
  const agendaLive = document.querySelectorAll('[aria-label="Call agenda"] [aria-live="polite"]').length;
  const liveRegions = stage ? stage.querySelectorAll('[aria-live="polite"]').length : 0;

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

  const deck = document.querySelector('section[aria-label="Call deck"]');
  const deckInfo = deck
    ? {
        title: deck.querySelector("p") ? (deck.querySelector("p").textContent || "").trim().slice(0, 80) : "",
        counter: (deck.innerText.match(/\d+\s*\/\s*\d+/) || [""])[0],
        insideStage: stageRect ? inside(rectOf(deck), stageRect, 1) : null,
      }
    : null;
  // Deck controls must sit inside the panel's visible area.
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

  // Narrow pinning: MingRoom's root sticks under the header while the draft
  // notes (its parent wrapper) still extend; past the wrapper bottom the
  // root releases normally (root bottom equals wrapper bottom).
  let pin = { rootPresent: root != null };
  if (root && headerH != null) {
    const rootRect = rectOf(root);
    const wrap = root.parentElement;
    const wrapRect = wrap ? rectOf(wrap) : null;
    pin = {
      rootPresent: true,
      rootTop: Math.round(rootRect.y),
      headerH,
      rootH: Math.round(rootRect.h),
      wrapperBottom: wrapRect ? Math.round(wrapRect.y + wrapRect.h) : null,
      pinned: Math.abs(rootRect.y - headerH) <= 2,
      released: wrapRect ? Math.abs(rootRect.y + rootRect.h - (wrapRect.y + wrapRect.h)) <= 2 : null,
    };
  }

  const sticky = [...document.querySelectorAll("#main div")].find((d) => window.getComputedStyle(d).position === "sticky") || null;
  const stickyInfo = sticky
    ? { top: window.getComputedStyle(sticky).top, rect: rectOf(sticky), zIndex: window.getComputedStyle(sticky).zIndex }
    : null;

  const videos = [...document.querySelectorAll("video")];
  const mainVideo = videos.find((v) => v.getAttribute("data-zone") !== "pip") || null;
  const videoRect = mainVideo ? rectOf(mainVideo) : null;
  const stageW = stageRect ? Math.round(stageRect.w) : null;

  const chapterFrame = document.querySelector('iframe[title^="Chapter deck:"]');
  const chapterPresent =
    chapterFrame != null || document.body.innerText.includes("Chapter on this page");
  const frame = {
    present: chapterFrame != null,
    h: chapterFrame ? Math.round(chapterFrame.getBoundingClientRect().height) : null,
    meetsMin: chapterFrame ? chapterFrame.getBoundingClientRect().height >= 160 - 1 : null,
    title: chapterFrame ? chapterFrame.getAttribute("title") : null,
    srcOk: chapterFrame ? /^\/ming\/presentations\/[a-z0-9-]+\.pdf/.test(chapterFrame.getAttribute("src") || "") : null,
  };
  const genuiUsed = window.__GENUI_USED__ === true;
  // Phase-31 follow-ups. The PiP must not hide a focusable control, so it
  // must intersect none of the chapter frame, the chapter iframe, the
  // shared slide, or the sheet (sheet/alert hits stay on `pip` above).
  const frameZ = zoneRect("frame");
  const iframeEl = document.querySelector('iframe[title^="Chapter deck:"]');
  const iframeRect = iframeEl && iframeEl.getBoundingClientRect().width > 0 ? rectOf(iframeEl) : null;
  const slideEl = document.querySelector('video[aria-label^="The slide Ming is sharing"]');
  const slideRect = slideEl && slideEl.getBoundingClientRect().width > 0 ? rectOf(slideEl) : null;
  const pipClearance = {
    pipPresent: pipZ != null,
    frame: !(pipZ && frameZ && hits(pipZ.r, frameZ.r)),
    iframe: !(pipZ && iframeRect && hits(pipZ.r, iframeRect)),
    slide: !(pipZ && slideRect && hits(pipZ.r, slideRect)),
    sheet: !(pipZ && sheetZ && hits(pipZ.r, sheetZ.r)),
  };

  // Caption and alert plates are content-fit: no wider than the stage slot
  // they sit in, with no clipped horizontal overflow; the alert stays at or
  // below 96px tall (mirrors alert.maxOk with the width half of the rule).
  const plateFit = (found) =>
    found
      ? {
          present: true,
          withinStage: stageRect ? found.r.w <= stageRect.w + 1 : null,
          noHOverflow: found.el.scrollWidth <= found.el.clientWidth + 1,
        }
      : { present: false };
  const captionFit = plateFit(captionZ);
  // Long captions: the last character of the caption text (Range rect of
  // its last text node) must lie inside both the clamp box and the plate,
  // so a clipped tail fails instead of rendering cut off.
  if (captionFit.present) {
    let tailVisible = false;
    const walker = document.createTreeWalker(captionZ.el, NodeFilter.SHOW_TEXT);
    let node = null;
    let next = walker.nextNode();
    while (next) {
      if (next.textContent && next.textContent.trim().length > 0) node = next;
      next = walker.nextNode();
    }
    if (node) {
      const text = node.textContent || "";
      const range = document.createRange();
      range.setStart(node, text.length - 1);
      range.setEnd(node, text.length);
      const r = rectOf({ getBoundingClientRect: () => range.getBoundingClientRect() });
      let box = node.parentElement;
      while (box && box !== captionZ.el) {
        const cs = window.getComputedStyle(box);
        if (cs.maxHeight !== "none" && parseFloat(cs.maxHeight) > 0) break;
        box = box.parentElement;
      }
      const plate = captionZ.el.querySelector("[data-glass-surface]") || captionZ.el;
      const plateRect = rectOf(plate);
      const boxRect = box && box !== captionZ.el ? rectOf(box) : plateRect;
      tailVisible = inside(r, boxRect, 1) && inside(r, plateRect, 1);
    }
    captionFit.tailVisible = tailVisible;
  }
  const alertFit = alertZ
    ? {
        ...plateFit(alertZ),
        heightOk: alertZ.r.h <= 96 + 1,
        // The plate must stay inside its slot rect (Vercel "Errors escape
        // their slot"): the zone carries the slot, the glass surface the
        // content-fit plate.
        inSlot: (() => {
          const plate = alertZ.el.querySelector("[data-glass-surface]") || alertZ.el;
          return inside(rectOf(plate), alertZ.r, 1);
        })(),
      }
    : { present: false };

  // Wrapping glass controls must not clip vertically: overflow text would
  // hide a second line inside a fixed-height control.
  const glassOverflow = [...document.querySelectorAll("[data-glass-control]")]
    .filter((el) => {
      const r = rectOf(el);
      return r.w > 0 && r.h > 0 && el.scrollHeight > el.clientHeight + 1;
    })
    .slice(0, 20)
    .map((el) => ({ text: short(el), sh: el.scrollHeight, ch: el.clientHeight }));

  // Every aria-controls id must resolve to a node in the DOM.
  const ariaControls = [...document.querySelectorAll("[aria-controls]")].map((el) => {
    const ids = (el.getAttribute("aria-controls") || "").trim().split(/\s+/).filter(Boolean);
    return { text: short(el), ids, missing: ids.filter((id) => !document.getElementById(id)) };
  });
  const ariaControlsMissing = ariaControls.filter((c) => c.missing.length > 0);

  // Sheets render panels bare: no Show/Hide toggle may live in a sheet.
  // Non-empty fails the cell.
  const sheetToggles = [...document.querySelectorAll('[data-zone="sheet"] button')]
    .filter((b) => /^(show|hide)$/i.test((b.textContent || "").trim()))
    .map((b) => ({ text: (b.textContent || "").trim().slice(0, 40) }));

  // Closed sheets and collapsed panels keep hidden controls mounted: no
  // rendered tabbable element may hide under .visually-hidden inside the
  // stage. Unrendered nodes (display:none, e.g. inside [hidden] panels)
  // and visibility:hidden subtrees are not tabbable and never match.
  // Non-empty fails the cell.
  const hiddenFocusables = stage
    ? [...stage.querySelectorAll("button, a[href], input, select, textarea, iframe, [tabindex]")]
        .filter((el) => {
          if (!el.closest(".visually-hidden")) return false;
          if (el.disabled === true) return false;
          const tabindex = el.getAttribute("tabindex");
          if (tabindex !== null && Number.parseInt(tabindex, 10) < 0) return false;
          if (el.getClientRects().length === 0) return false;
          if (window.getComputedStyle(el).visibility === "hidden") return false;
          return true;
        })
        .slice(0, 20)
        .map((el) => ({ tag: el.tagName.toLowerCase(), text: short(el) }))
    : [];

  return {
    hScroll,
    clipped,
    headerH,
    contentW,
    stageW,
    stage: stageInfo,
    zones,
    zonesOutsideStage,
    flowHits,
    videoPresent: videos.length,
    videoRect,
    faceSafeY,
    band,
    stripTop,
    stripSource,
    bandHits,
    sheet,
    pip,
    pipClearance,
    alert,
    captionFit,
    alertFit,
    glassOverflow,
    ariaControlsMissing,
    sheetToggles,
    hiddenFocusables,
    callbar,
    cornerControls,
    glass,
    agendaLive,
    liveRegions,
    inScopeTargets,
    chromeTargets,
    smallTargets: inScopeTargets,
    focusChecks,
    deck: deckInfo,
    deckControls,
    pin,
    sticky: stickyInfo,
    chapterPresent,
    chapterTitle: frame.title,
    frame,
    genuiUsed,
  };
}
