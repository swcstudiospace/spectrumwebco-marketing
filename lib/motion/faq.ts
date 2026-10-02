import { animate, stagger } from "animejs";
import { qs, qsa } from "@/lib/motion/dom";

type Bento = {
  grid: HTMLElement;
  cells: HTMLElement[];
  open: HTMLElement | null;
  busy: boolean;
};

const cardOf = (cell: HTMLElement) => qs<HTMLDetailsElement>(cell, "details[data-faq]") as HTMLDetailsElement;
const bodyOf = (cell: HTMLElement) => qs(cell, "[data-faq-body]");

function clear(el: HTMLElement, ...props: string[]) {
  props.forEach((p) => el.style.removeProperty(p));
}

export function setupFaq(root: HTMLElement, reduce: boolean) {
  const grids = qsa(root, "[data-bento]");
  if (!grids.length) return () => {};

  const bentos: Bento[] = grids.map((grid) => ({ grid, cells: qsa(grid, "[data-bento-cell]"), open: null, busy: false }));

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
    const others = b.cells.filter((c) => c !== cell).map(cardOf);
    b.busy = true;
    b.open = cell;

    const settle = () => {
      const first = card.getBoundingClientRect();
      const area = b.grid.offsetHeight;
      b.grid.style.minHeight = `${area}px`;
      if (body && !reduce) body.style.height = "0px";
      card.open = true;
      card.classList.add("is-open");
      cell.classList.add("is-solo");
      b.grid.classList.add("bento--solo");
      card.style.minHeight = `${area}px`;

      if (reduce || !body) {
        b.busy = false;
        return;
      }
      morph(card, first, 560, () => {
        b.busy = false;
      });
      animate(body, {
        height: [0, body.scrollHeight],
        opacity: [0, 1],
        duration: 520,
        delay: 260,
        ease: "out(3)",
        onComplete: () => clear(body, "height"),
      });
    };

    if (reduce) {
      settle();
      return;
    }
    animate(others, {
      opacity: [1, 0],
      scale: [1, 0.92],
      filter: ["blur(0px)", "blur(8px)"],
      duration: 260,
      ease: "in(2)",
      delay: stagger(35),
      onComplete: settle,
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
      card.open = false;
      card.classList.remove("is-open");
      cell.classList.remove("is-solo");
      b.grid.classList.remove("bento--solo");
      clear(card, "min-height");
      clear(b.grid, "min-height");
      b.open = null;

      if (reduce) {
        others.forEach((o) => clear(o, "opacity", "transform", "filter"));
        b.busy = false;
        return;
      }
      morph(card, first, 480, () => {
        b.busy = false;
      });
      animate(others, {
        opacity: [0, 1],
        scale: [0.92, 1],
        filter: ["blur(8px)", "blur(0px)"],
        duration: 420,
        ease: "out(3)",
        delay: stagger(45, { start: 160 }),
        onComplete: () => others.forEach((o) => clear(o, "opacity", "transform", "filter")),
      });
    };

    if (reduce || !body) {
      restore();
      return;
    }
    animate(body, {
      height: [body.offsetHeight, 0],
      opacity: [1, 0],
      duration: 240,
      ease: "in(2)",
      onComplete: () => {
        restore();
        clear(body, "height", "opacity");
      },
    });
  };

  const offs: (() => void)[] = [];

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
    offs.forEach((fn) => fn());
    document.removeEventListener("pointerdown", onPointer);
    document.removeEventListener("keydown", onKey);
  };
}
