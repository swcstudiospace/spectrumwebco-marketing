import { animate, stagger } from "animejs";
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

function clear(el: HTMLElement, ...props: string[]) {
  props.forEach((p) => el.style.removeProperty(p));
}

export function setupFaq(root: HTMLElement, reduce: boolean) {
  const grids = qsa(root, "[data-bento]");
  if (!grids.length) return () => {};

  const sync = () => document.documentElement.toggleAttribute("data-faq-busy", bentos.some((x) => x.busy));
  const bentos: Bento[] = grids.map((grid) => {
    let busy = false;
    return {
      grid,
      cells: qsa(grid, "[data-bento-cell]"),
      open: null,
      get busy() {
        return busy;
      },
      set busy(value: boolean) {
        busy = value;
        sync();
      },
      ro: null,
    };
  });

  const morph = (card: HTMLElement, first: DOMRect, duration: number, done: () => void) => {
    const last = card.getBoundingClientRect();
    animate(card, {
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

  const open = (b: Bento, cell: HTMLElement) => {
    const card = cardOf(cell);
    const body = bodyOf(cell);
    const summary = qs(cell, "summary");
    const others = b.cells.filter((c) => c !== cell).map(cardOf);
    b.busy = true;
    b.open = cell;
    b.grid.style.width = `${b.grid.offsetWidth}px`;

    const settle = (pre?: { first: DOMRect; area: number }) => {
      const first = pre?.first ?? card.getBoundingClientRect();
      const area = pre?.area ?? b.grid.offsetHeight;
      b.grid.style.minHeight = `${area}px`;
      if (body && !reduce) body.style.height = "0px";
      card.open = true;
      card.classList.add("is-open");
      cell.classList.add("is-solo");
      b.grid.classList.add("bento--solo");
      // Pin the open card to the grid's pre-open size: the answer can
      // never stretch the grid and shift the page. Anything taller than
      // the leftover room scrolls inside the answer instead.
      card.style.minHeight = `${area}px`;
      card.style.maxHeight = `${area}px`;
      const headroom = () => Math.max(0, area - (summary?.offsetHeight ?? 0));
      const label = (summary?.textContent ?? "Answer").trim() || "Answer";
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
          body.removeAttribute("tabindex");
          body.removeAttribute("role");
          body.removeAttribute("aria-label");
          body.classList.remove("is-scrollable");
          body.classList.remove("is-end");
        }
      };
      const watch = () => {
        b.ro?.disconnect();
        b.onScroll?.();
        b.onScroll = undefined;
        const ro = new ResizeObserver(refit);
        ro.observe(card);
        b.ro = ro;
        if (body) {
          const onScroll = () => checkEnd();
          body.addEventListener("scroll", onScroll, { passive: true });
          onScroll();
          b.onScroll = () => body.removeEventListener("scroll", onScroll);
        }
      };

      if (reduce || !body) {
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
      animate(body, {
        height: [0, target],
        opacity: [0, 1],
        duration: 310,
        delay: 210,
        ease: "out(3)",
        onComplete: () => {
          // Navigation may have torn the page down mid-animation: never
          // create an observer on a detached tree.
          if (torn) return;
          body.style.overflowY = "auto";
          clear(body, "height");
          b.busy = false;
          watch();
          refit();
        },
      });
    };

    if (reduce) {
      settle();
      return;
    }
    const preFirst = card.getBoundingClientRect();
    const preArea = b.grid.offsetHeight;
    // Pin the non-open cells out of flow so the solo `display: none` (applied
    // in settle) cannot vanish them on the click frame: they fade in place as
    // an overlay while the grid height stays pinned by `minHeight`.
    if (getComputedStyle(b.grid).position === "static") b.grid.style.position = "relative";
    const gridBox = b.grid.getBoundingClientRect();
    b.cells.filter((c) => c !== cell).forEach((c) => {
      const r = c.getBoundingClientRect();
      c.style.position = "absolute";
      c.style.left = `${r.left - gridBox.left}px`;
      c.style.top = `${r.top - gridBox.top}px`;
      c.style.width = `${r.width}px`;
    });
    // Start the morph on the same frame as the click: settle reuses the
    // pre-pin `first`/area, and the others tween touches only composited
    // transform/opacity so it causes no layout shift. The body chain
    // (delay + expand) outlasts the fade, so it owns `busy`; the degenerate
    // no-body card re-arms the guard around the fade instead.
    settle({ first: preFirst, area: preArea });
    if (!body) b.busy = true;
    animate(others, {
      opacity: [1, 0],
      scale: [1, 0.92],
      duration: 260,
      ease: "in(2)",
      delay: stagger(35),
      onComplete: () => {
        b.cells.forEach((c) => clear(c, "position", "left", "top", "width"));
        clear(b.grid, "position");
        others.forEach((o) => clear(o, "opacity", "transform"));
        if (!body) b.busy = false;
      },
    });
  };

  const close = (b: Bento) => {
    const cell = b.open;
    if (!cell) return;
    const card = cardOf(cell);
    const body = bodyOf(cell);
    const others = b.cells.filter((c) => c !== cell).map(cardOf);
    b.busy = true;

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
      b.ro?.disconnect();
      b.ro = null;
      b.onScroll?.();
      b.onScroll = undefined;
      if (body) {
        clear(body, "max-height", "overflow-y");
        body.removeAttribute("tabindex");
        body.removeAttribute("role");
        body.removeAttribute("aria-label");
        body.classList.remove("is-scrollable");
        body.classList.remove("is-end");
      }
      b.open = null;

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
      if (title) {
        void title.offsetWidth;
        clear(title, "transition");
      }
      morph(card, first, 480, finish);
      animate(others, {
        opacity: [0, 1],
        scale: [0.92, 1],
        duration: 420,
        ease: "out(3)",
        delay: stagger(45, { start: 160 }),
        onComplete: () => others.forEach((o) => clear(o, "opacity", "transform")),
      });
    };

    if (reduce || !body) {
      restore();
      return;
    }
    animate(body, {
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

  const offs: (() => void)[] = [];
  let torn = false;

  bentos.forEach((b) => {
    b.cells.forEach((cell) => {
      const summary = qs(cell, "summary");
      const onClick = (e: Event) => {
        e.preventDefault();
        if (b.busy) return;
        if (b.open === cell) close(b);
        else if (!b.open) open(b, cell);
      };
      summary?.addEventListener("click", onClick);
      offs.push(() => summary?.removeEventListener("click", onClick));
    });
  });

  const onPointer = (e: PointerEvent) => {
    const target = e.target as Node;
    bentos.forEach((b) => {
      if (b.open && !b.busy && !b.open.contains(target)) close(b);
    });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    bentos.forEach((b) => {
      if (!b.open || b.busy) return;
      const summary = qs(b.open, "summary");
      close(b);
      summary?.focus();
    });
  };
  document.addEventListener("pointerdown", onPointer);
  document.addEventListener("keydown", onKey);

  return () => {
    torn = true;
    document.documentElement.removeAttribute("data-faq-busy");
    offs.forEach((fn) => fn());
    bentos.forEach((b) => {
      b.ro?.disconnect();
      b.onScroll?.();
      b.onScroll = undefined;
    });
    document.removeEventListener("pointerdown", onPointer);
    document.removeEventListener("keydown", onKey);
  };
}
