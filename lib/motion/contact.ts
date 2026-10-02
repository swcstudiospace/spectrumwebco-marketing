import { animate } from "animejs";
import { qs } from "@/lib/motion/dom";

export function setupContact(root: HTMLElement) {
  const form = qs<HTMLFormElement>(root, "[data-contact-form]");
  if (!form) return () => {};
  const status = qs(form, "[data-form-status]");
  const button = qs<HTMLButtonElement>(form, "button[type=submit]");
  const buttonLabel = button ? qs(button, ".btn__label") : null;
  const select = qs<HTMLSelectElement>(form, "select[name=need]");
  const idleLabel = buttonLabel?.textContent ?? "";

  const interest = new URLSearchParams(window.location.search).get("interest");
  if (select && interest && Array.from(select.options).some((o) => o.value === interest)) {
    select.value = interest;
  }

  const show = (state: "sent" | "failed") => {
    if (!status) return;
    status.dataset.state = state;
    status.textContent = form.dataset[state === "sent" ? "sentText" : "failedText"] ?? "";
    animate(status, { opacity: [0, 1], y: [8, 0], duration: 500, ease: "out(3)" });
  };

  const onSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (form.dataset.busy === "true") return;
    form.dataset.busy = "true";
    if (button) button.disabled = true;
    if (buttonLabel) buttonLabel.textContent = form.dataset.sendingText ?? idleLabel;
    if (status) {
      status.textContent = "";
      delete status.dataset.state;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      if (select && interest) select.value = interest;
      show("sent");
    } catch {
      show("failed");
    } finally {
      form.dataset.busy = "false";
      if (button) button.disabled = false;
      if (buttonLabel) buttonLabel.textContent = idleLabel;
    }
  };

  form.addEventListener("submit", onSubmit);
  return () => form.removeEventListener("submit", onSubmit);
}
