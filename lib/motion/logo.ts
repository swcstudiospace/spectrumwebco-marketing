import { animate, createAnimatable } from "animejs";
import { qsa } from "@/lib/motion/dom";
import { must } from "@/lib/must";

export function setupLogo() {
  const bodies = qsa(document, "[data-logo-body]");
  if (!bodies.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const spins = qsa(document, "[data-logo-spin]");
  const idle = animate(spins, { rotateY: 360, duration: 16000, ease: "linear", loop: true });
  const aims = bodies.map((body) => createAnimatable(body, { rotateX: 900, rotateY: 900, rotateZ: 900, ease: "out(3)" }));
  const visible = bodies.map(() => true);

  let frame = 0;
  let max = 1;
  let scrollY = window.scrollY;
  const measure = () => {
    max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };
  measure();
  const resized = new ResizeObserver(measure);
  resized.observe(document.body);

  const aim = (n: number) => {
    const progress = scrollY / max;
    const body = must(aims[n], "logo body");
    must(body.rotateX, "logo rotateX")(progress * 360);
    must(body.rotateY, "logo rotateY")(progress * 720);
    must(body.rotateZ, "logo rotateZ")(Math.sin(progress * Math.PI * 4) * 18);
  };
  const update = () => {
    frame = 0;
    for (let n = 0; n < aims.length; n++) if (visible[n]) aim(n);
  };

  const hosts = bodies.map((body) => body.closest(".cube3d") ?? body);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const n = hosts.indexOf(entry.target);
      if (n < 0) continue;
      visible[n] = entry.isIntersecting;
      if (entry.isIntersecting) aim(n);
    }
  });
  hosts.forEach((host) => observer.observe(host));

  const onScroll = () => {
    scrollY = window.scrollY;
    if (!frame) frame = requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });

  return () => {
    resized.disconnect();
    observer.disconnect();
    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
    // Revert, not pause: a reduced-motion switch tears this down live, and a paused spin would leave the logo turned.
    idle.revert();
    aims.forEach((a) => a.revert());
  };
}
