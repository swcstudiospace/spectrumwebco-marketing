export function setupGate(elements: Element[]) {
  if (!elements.length || !("IntersectionObserver" in window)) return () => {};
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.classList.toggle("is-paused", !entry.isIntersecting);
    },
    { rootMargin: "80px 0px" },
  );
  elements.forEach((el) => observer.observe(el));
  return () => {
    observer.disconnect();
    elements.forEach((el) => el.classList.remove("is-paused"));
  };
}
