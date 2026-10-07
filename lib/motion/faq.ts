import { animate, stagger, type AnimationParams, type JSAnimation } from "animejs";
import { qs, qsa } from "@/lib/motion/dom";

type Bento = {
  grid: HTMLElement;
  cells: HTMLElement[];
  open: HTMLElement | null;
  busy: boolean;
  ro: ResizeObserver | null;
  onScroll?: () => void;
};

const cardOf = (cell: HTMLElement) => qs<HTMLDetailsElement>(cell, "details[data-faq]") as HTMLDetailsElement;
const bodyOf = (cell: HTMLElement) => qs(cell, "[data-faq-body]");
const reopen = new WeakMap<HTMLElement, number>();

function clear(el: HTMLElement, ...props: string[]) {
  props.forEach((p) => el.style.removeProperty(p));
}

function unlabel(body: HTMLElement) {
  body.removeAttribute("tabindex");
  body.removeAttribute("role");
  body.removeAttribute("aria-label");
  body.classList.remove("is-scrollable", "is-end");
}

export function setupFaq(root: HTMLElement, reduce: boolean) {
  const grids = qsa(root, "[data-bento]");
  if (!grids.length) return () => {};

  const bentos: Bento[] = grids.map((grid) => ({
    grid,
    cells: qsa(grid, "[data-bento-cell]"),
    open: null,
    busy: false,
    ro: null,
  }));
  const live = new Set<JSAnimation>();

  const run = (targets: HTMLElement | HTMLElement[], params: AnimationParams) => {
    live.forEach((a) => {
      if (a.completed) live.delete(a);
    });
    live.add(animate(targets, params));
  };

  const morph = (card: HTMLElement, first: DOMRect, duration: number, done: () => void) => {
    const last = card.getBoundingClientRect();
    run(card, {
      x: [first.left - last.left, 0],
      y: [first.top - last.top, 0],
      width: [first.width, last.width],
      height: [first.height, last.height],
      duration,
      ease: "out(4)",
      onComplete: () => {
        clear(card, "transform", "width", "height");
        done();
      },
    });
  };

  const open = (b: Bento, cell: HTMLElement, instant = false) => {
    const still = reduce || instant;
    const card = cardOf(cell);
    const body = bodyOf(cell);
    const summary = qs(cell, "summary");
    const title = qs(cell, ".bento__title");
    const rest = b.cells.filter((c) => c !== cell);
    const others = rest.map(cardOf);
    b.busy = true;
    b.open = cell;
    b.grid.style.width = `${b.grid.offsetWidth}px`;

    const settle = (pre?: { first: DOMRect; area: number }) => {
      const first = pre?.first ?? card.getBoundingClientRect();
      const area = pre?.area ?? b.grid.offsetHeight;
      b.grid.style.minHeight = `${area}px`;
      if (body && !still) body.style.height = "0px";
      if (title) title.style.transition = "none";
      card.open = true;
      card.classList.add("is-open");
      cell.classList.add("is-solo");
      if (!pre) b.grid.classList.add("bento--solo");
      // Pin the open card to the grid's pre-open size: the answer can
      // never stretch the grid and shift the page. Anything taller than
      // the leftover room scrolls inside the answer instead.
      card.style.minHeight = `${area}px`;
      card.style.maxHeight = `${area}px`;
      if (title) {
        void title.offsetWidth;
        clear(title, "transition");
      }
      const headroom = () => Math.max(0, area - (summary?.offsetHeight ?? 0));
      const label = (title?.textContent ?? "").trim() || "Answer";
      // Keep the fit live after fonts load or the viewport resizes: the
      // card stays pinned, the scroll fallback keeps working, and the
      // answer is keyboard-focusable only while it actually scrolls.
      const checkEnd = () => {
        if (!body) return;
        body.classList.toggle("is-end", body.scrollHeight - body.scrollTop - body.clientHeight <= 2);
      };
      const refit = () => {
        if (!body || b.open !== cell) return;
        const capped = `${headroom()}px`;
        if (body.style.maxHeight !== capped) body.style.maxHeight = capped;
        if (b.busy) return;
        checkEnd();
        const scrollable = body.scrollHeight > body.clientHeight;
        const labelled = body.hasAttribute("tabindex");
        if (scrollable && !labelled) {
          body.setAttribute("tabindex", "0");
          body.setAttribute("role", "region");
          body.setAttribute("aria-label", label);
          body.classList.add("is-scrollable");
        } else if (!scrollable && labelled) {
          unlabel(body);
        }
      };
      const watch = () => {
        b.ro?.disconnect();
        b.onScroll?.();
        b.onScroll = undefined;
        const ro = new ResizeObserver(refit);
        ro.observe(card);
        if (summary) ro.observe(summary);
        b.ro = ro;
        if (body) {
          const onScroll = () => checkEnd();
          body.addEventListener("scroll", onScroll, { passive: true });
          onScroll();
          b.onScroll = () => body.removeEventListener("scroll", onScroll);
        }
      };

      if (still || !body) {
        if (body) {
          body.style.maxHeight = `${headroom()}px`;
          body.style.overflowY = "auto";
        }
        b.busy = false;
        if (body) {
          watch();
          refit();
        }
        return;
      }
      // The card is pinned and measured synchronously above, so the answer
      // target is already the final-width size: expand on a short delay
      // overlapping the morph tail instead of waiting for it to land.
      const room = headroom();
      body.style.maxHeight = `${room}px`;
      const target = Math.min(body.scrollHeight, room);
      morph(card, first, 370, () => {});
      run(body, {
        height: [0, target],
        opacity: [0, 1],
        duration: 310,
        delay: 210,
        ease: "out(3)",
        onComplete: () => {
          body.style.overflowY = "auto";
          clear(body, "height");
          b.busy = false;
          watch();
          refit();
        },
      });
    };

    if (still) {
      settle();
      return;
    }
    const preFirst = card.getBoundingClientRect();
    const preArea = b.grid.offsetHeight;
    // Pin the non-open cells out of flow: they fade in place as an overlay
    // while the grid height stays pinned by `minHeight`.
    if (getComputedStyle(b.grid).position === "static") b.grid.style.position = "relative";
    const gridBox = b.grid.getBoundingClientRect();
    const rects = rest.map((c) => c.getBoundingClientRect());
    rest.forEach((c, i) => {
      c.style.position = "absolute";
      c.style.left = `${rects[i].left - gridBox.left}px`;
      c.style.top = `${rects[i].top - gridBox.top}px`;
      c.style.width = `${rects[i].width}px`;
    });
    cell.style.zIndex = "2";
    // Start the morph on the same frame as the click: settle reuses the
    // pre-pin `first`/area, and the others tween touches only composited
    // transform/opacity so it causes no layout shift. The body chain
    // (delay + expand) outlasts the fade, so it owns `busy`; the degenerate
    // no-body card re-arms the guard around the fade instead.
    settle({ first: preFirst, area: preArea });
    if (!body) b.busy = true;
    const hide = () => {
      b.grid.classList.add("bento--solo");
      b.cells.forEach((c) => clear(c, "position", "left", "top", "width", "z-index"));
      clear(b.grid, "position");
      others.forEach((o) => clear(o, "opacity", "transform"));
      if (!body) b.busy = false;
    };
    if (!others.length) {
      hide();
      return;
    }
    run(others, {
      opacity: [1, 0],
      scale: [1, 0.92],
      duration: 260,
      ease: "in(2)",
      delay: stagger(35),
      onComplete: hide,
    });
  };

  const close = (b: Bento) => {
    const cell = b.open;
    if (!cell) return;
    const card = cardOf(cell);
    const body = bodyOf(cell);
    const others = b.cells.filter((c) => c !== cell).map(cardOf);
    b.busy = true;
    b.open = null;

    const restore = () => {
      const first = card.getBoundingClientRect();
      const area = b.grid.offsetHeight;
      const title = qs(cell, ".bento__title");
      if (title) title.style.transition = "none";
      card.open = false;
      card.classList.remove("is-open");
      cell.classList.remove("is-solo");
      b.grid.classList.remove("bento--solo");
      clear(card, "min-height", "max-height");
      if (title) {
        void title.offsetWidth;
        clear(title, "transition");
      }
      b.ro?.disconnect();
      b.ro = null;
      b.onScroll?.();
      b.onScroll = undefined;
      if (body) {
        clear(body, "max-height", "overflow-y");
        unlabel(body);
      }

      const finish = () => {
        b.cells.forEach((c) => clear(c, "position", "left", "top", "width", "z-index"));
        clear(b.grid, "position", "min-height", "width");
        b.busy = false;
      };

      if (reduce) {
        others.forEach((o) => clear(o, "opacity", "transform"));
        finish();
        return;
      }
      // Freeze the grid at its open size, measure the final layout once, then
      // lift every cell out of flow at its final spot. The morph and the
      // sibling fade-in then run on composited properties only, so nothing
      // reflows, the grid never grows, and the browser's scroll anchoring has
      // nothing to chase.
      b.grid.style.minHeight = `${area}px`;
      if (getComputedStyle(b.grid).position === "static") b.grid.style.position = "relative";
      const gridBox = b.grid.getBoundingClientRect();
      const rects = b.cells.map((c) => c.getBoundingClientRect());
      b.cells.forEach((c, i) => {
        c.style.position = "absolute";
        c.style.left = `${rects[i].left - gridBox.left}px`;
        c.style.top = `${rects[i].top - gridBox.top}px`;
        c.style.width = `${rects[i].width}px`;
      });
      cell.style.zIndex = "2";
      let pending = others.length ? 2 : 1;
      const done = () => {
        pending -= 1;
        if (!pending) finish();
      };
      morph(card, first, 480, done);
      if (!others.length) return;
      run(others, {
        opacity: [0, 1],
        scale: [0.92, 1],
        duration: 420,
        ease: "out(3)",
        delay: stagger(45, { start: 160 }),
        onComplete: () => {
          others.forEach((o) => clear(o, "opacity", "transform"));
          done();
        },
      });
    };

    if (reduce || !body) {
      restore();
      return;
    }
    run(body, {
      height: [body.offsetHeight, 0],
      opacity: [1, 0],
      duration: 200,
      ease: "in(2)",
      onComplete: () => {
        restore();
        clear(body, "height", "opacity");
      },
    });
  };

  const reset = (b: Bento) => {
    const cards = b.cells.map(cardOf);
    const bodies = b.cells.map(bodyOf).filter((body): body is HTMLElement => body !== null);
    const quiet = qsa(b.grid, "*");
    b.ro?.disconnect();
    b.ro = null;
    b.onScroll?.();
    b.onScroll = undefined;
    quiet.forEach((el) => el.style.setProperty("transition", "none", "important"));
    b.cells.forEach((c) => {
      c.classList.remove("is-solo");
      clear(c, "position", "left", "top", "width", "z-index");
    });
    cards.forEach((card) => {
      card.open = false;
      card.classList.remove("is-open");
      clear(card, "min-height", "max-height", "width", "height", "transform", "opacity");
    });
    bodies.forEach((body) => {
      clear(body, "height", "max-height", "overflow-y", "opacity");
      unlabel(body);
    });
    b.grid.classList.remove("bento--solo");
    clear(b.grid, "position", "min-height", "width");
    void b.grid.offsetWidth;
    quiet.forEach((el) => clear(el, "transition"));
    b.open = null;
    b.busy = false;
  };

  const offs: (() => void)[] = [];

  bentos.forEach((b) => {
    b.cells.forEach((cell) => {
      const summary = qs(cell, "summary");
      const card = cardOf(cell);
      const onClick = (e: Event) => {
        e.preventDefault();
        if (b.busy) return;
        if (b.open === cell) close(b);
        else if (!b.open) open(b, cell);
      };
      const onToggle = () => {
        if (card.open && !b.open && !b.busy) open(b, cell);
      };
      summary?.addEventListener("click", onClick);
      card.addEventListener("toggle", onToggle);
      offs.push(() => {
        summary?.removeEventListener("click", onClick);
        card.removeEventListener("toggle", onToggle);
      });
    });
  });

  const onOutside = (e: MouseEvent) => {
    const target = e.target as Node;
    bentos.forEach((b) => {
      if (b.open && !b.busy && !b.open.contains(target)) close(b);
    });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    const active = document.activeElement;
    bentos.forEach((b) => {
      if (!b.open || b.busy) return;
      if (active && active !== document.body && !b.open.contains(active)) return;
      const summary = qs(b.open, "summary");
      close(b);
      summary?.focus({ preventScroll: true });
    });
  };
  document.addEventListener("click", onOutside);
  document.addEventListener("keydown", onKey);

  bentos.forEach((b) => {
    const at = reopen.get(b.grid) ?? b.cells.findIndex((c) => cardOf(c).open);
    reopen.delete(b.grid);
    if (at >= 0 && b.cells[at]) open(b, b.cells[at], true);
  });

  return () => {
    offs.forEach((fn) => fn());
    document.removeEventListener("click", onOutside);
    document.removeEventListener("keydown", onKey);
    live.forEach((a) => a.revert());
    live.clear();
    bentos.forEach((b) => {
      const active = document.activeElement;
      if (b.open && active && b.open.contains(active)) qs(b.open, "summary")?.focus({ preventScroll: true });
      if (b.open) reopen.set(b.grid, b.cells.indexOf(b.open));
      reset(b);
    });
  };
}
