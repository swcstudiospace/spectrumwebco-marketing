import { animate, onScroll, stagger, utils, type JSAnimation } from "animejs";
import { qs, qsa } from "@/lib/motion/dom";

type Item = {
  el: HTMLDetailsElement;
  summary: HTMLElement | null;
  body: HTMLElement | null;
  run: JSAnimation | null;
};

type List = { root: HTMLElement; items: Item[]; name: string | null; open: Item | null; intro: (() => void) | null };

type Pin = { el: HTMLElement; from: number; applied: number };

function clear(el: HTMLElement | null, ...props: string[]) {
  if (el) props.forEach((p) => el.style.removeProperty(p));
}

const layoutTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;

export function setupFaq(root: HTMLElement, reduce: boolean) {
  const lists: List[] = qsa(root, "[data-faq-list]").map((el) => {
    const items = qsa<HTMLDetailsElement>(el, "details[data-faq]").map((d) => ({
      el: d,
      summary: qs(d, "summary"),
      body: qs(d, "[data-faq-body]"),
      run: null,
    }));
    const name = items[0]?.el.getAttribute("name") ?? null;
    items.forEach((item) => item.el.removeAttribute("name"));
    const open = items.find((item) => item.el.open) ?? null;
    items.forEach((item) => {
      if (item !== open) item.el.open = false;
    });
    return { root: el, items, name, open, intro: null };
  });
  if (!lists.length) return () => {};

  const arrive = (list: List) => {
    if (reduce || list.root.getBoundingClientRect().top < window.innerHeight) return null;
    const rows = list.items.map((item) => item.summary).filter((row): row is HTMLElement => row !== null);
    const runs: JSAnimation[] = [];
    utils.set(list.root, { opacity: 0 });
    utils.set(rows, { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" });
    let entered = false;
    const watch = onScroll({
      target: list.root,
      enter: "bottom-=12% top",
      onEnter: () => {
        if (entered) return;
        entered = true;
        runs.push(animate(list.root, { opacity: 1, duration: 520, ease: "out(2)" }));
        runs.push(
          animate(rows, {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 620,
            delay: stagger(80, { start: 120 }),
            ease: "out(3)",
            onComplete: () => finish(),
          }),
        );
      },
    });
    const finish = () => {
      watch.revert();
      runs.forEach((a) => a.cancel());
      runs.length = 0;
      clear(list.root, "opacity");
      rows.forEach((row) => clear(row, "opacity", "clip-path"));
    };
    return finish;
  };
  lists.forEach((list) => {
    list.intro = arrive(list);
  });

  const html = document.documentElement;
  const running = new Set<Item>();
  let pin: Pin | null = null;

  const hold = () => {
    if (!pin) return;
    const shift = layoutTop(pin.el) - pin.from - pin.applied;
    if (Math.abs(shift) < 0.5) return;
    const before = window.scrollY;
    window.scrollBy({ top: shift, left: 0, behavior: "instant" });
    pin.applied += window.scrollY - before;
  };

  const settle = () => {
    if (running.size) return;
    hold();
    pin = null;
    clear(html, "overflow-anchor");
  };

  const stop = (item: Item) => {
    item.run?.cancel();
    item.run = null;
    running.delete(item);
  };

  const expand = (item: Item) => {
    const { el, body } = item;
    if (el.open && !item.run && !el.classList.contains("is-closing")) return;
    const from = el.open && body ? body.offsetHeight : 0;
    const fade = el.open && body ? parseFloat(getComputedStyle(body).opacity) : 0;
    stop(item);
    el.classList.remove("is-closing");
    if (reduce || !body) {
      el.open = true;
      clear(body, "height", "opacity");
      return;
    }
    body.style.height = `${from}px`;
    body.style.opacity = String(fade);
    el.open = true;
    const to = body.scrollHeight;
    running.add(item);
    item.run = animate(body, {
      height: [from, to],
      opacity: [fade, 1],
      duration: 480,
      ease: "out(4)",
      onUpdate: hold,
      onComplete: () => {
        clear(body, "height", "opacity");
        item.run = null;
        running.delete(item);
        settle();
      },
    });
  };

  const collapse = (item: Item) => {
    const { el, body } = item;
    stop(item);
    if (!el.open) return;
    if (reduce || !body) {
      el.open = false;
      el.classList.remove("is-closing");
      clear(body, "height", "opacity");
      return;
    }
    const from = body.offsetHeight;
    const fade = parseFloat(getComputedStyle(body).opacity);
    el.classList.add("is-closing");
    body.style.height = `${from}px`;
    running.add(item);
    item.run = animate(body, {
      height: [from, 0],
      opacity: [fade, 0],
      duration: 360,
      ease: "out(3)",
      onUpdate: hold,
      onComplete: () => {
        el.open = false;
        el.classList.remove("is-closing");
        clear(body, "height", "opacity");
        item.run = null;
        running.delete(item);
        settle();
      },
    });
  };

  const show = (list: List, item: Item, next: boolean) => {
    list.intro?.();
    list.intro = null;
    pin = { el: item.el, from: layoutTop(item.el), applied: 0 };
    html.style.overflowAnchor = "none";
    const prev = list.open;
    if (next) {
      list.open = item;
      expand(item);
      if (prev && prev !== item) collapse(prev);
    } else {
      list.open = null;
      collapse(item);
    }
    hold();
    settle();
  };

  const offs: (() => void)[] = [];

  lists.forEach((list) => {
    list.items.forEach((item) => {
      const onClick = (e: MouseEvent) => {
        e.preventDefault();
        show(list, item, list.open !== item);
      };
      const onToggle = () => {
        if (item.run) return;
        if (item.el.open && list.open !== item) show(list, item, true);
        else if (!item.el.open && list.open === item) list.open = null;
      };
      item.summary?.addEventListener("click", onClick);
      item.el.addEventListener("toggle", onToggle);
      offs.push(() => {
        item.summary?.removeEventListener("click", onClick);
        item.el.removeEventListener("toggle", onToggle);
      });
    });
  });

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    const active = document.activeElement;
    if (!active) return;
    const list = lists.find((l) => l.open?.el.contains(active));
    const item = list?.open;
    if (!list || !item) return;
    e.preventDefault();
    show(list, item, false);
    item.summary?.focus({ preventScroll: true });
  };
  document.addEventListener("keydown", onKey);

  return () => {
    offs.forEach((fn) => fn());
    document.removeEventListener("keydown", onKey);
    lists.forEach(({ items, name, open, intro }) => {
      intro?.();
      items.forEach((item) => {
        stop(item);
        item.el.open = open === item;
        item.el.classList.remove("is-closing");
        clear(item.body, "height", "opacity");
      });
      if (name) items.forEach((item) => item.el.setAttribute("name", name));
    });
    running.clear();
    pin = null;
    clear(html, "overflow-anchor");
  };
}
