import { animate } from "animejs";
import { qs, qsa } from "@/lib/motion/dom";

type Reply = { ok?: boolean; message?: string; reset?: boolean; redirect?: string };

function bind(form: HTMLFormElement) {
  const status = qs(form, "[data-form-status]");
  const button = qs<HTMLButtonElement>(form, "button[type=submit]");
  const label = button ? qs(button, ".btn__label") : null;
  const idle = label?.textContent ?? "";

  const notify = (text: string, state: "sent" | "failed") => {
    if (!text) return;
    window.dispatchEvent(
      new CustomEvent("swc:toast", {
        detail: { tone: state === "sent" ? "ok" : "error", message: text },
      }),
    );
  };

  const show = (text: string, state: "sent" | "failed") => {
    notify(text, state);
    if (!status) return;
    status.dataset.state = state;
    status.textContent = text;
    animate(status, { opacity: [0, 1], y: [8, 0], duration: 500, ease: "out(3)" });
   };

  const onSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (form.dataset.busy === "true") return;
    form.dataset.busy = "true";
    if (button) button.disabled = true;
    if (label) label.textContent = form.dataset.sendingText ?? idle;
    if (status) {
      status.textContent = "";
      delete status.dataset.state;
    }
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      const reply = (await res.json().catch(() => ({}))) as Reply;
      if (!res.ok || reply.ok === false) {
        show(reply.message ?? form.dataset.failedText ?? "", "failed");
        return;
      }
      if (reply.reset !== false) form.reset();
      show(reply.message ?? form.dataset.sentText ?? "", "sent");
      if (reply.redirect) {
        const target = reply.redirect;
        window.setTimeout(() => window.location.assign(target), 1400);
      }
    } catch {
      show(form.dataset.failedText ?? "", "failed");
    } finally {
      form.dataset.busy = "false";
      if (button) button.disabled = false;
      if (label) label.textContent = idle;
    }
  };

  form.addEventListener("submit", onSubmit);
  return () => form.removeEventListener("submit", onSubmit);
}

export function setupForms(root: ParentNode) {
  const cleanups = qsa<HTMLFormElement>(root, "form[data-ajax-form]").map(bind);
  return () => cleanups.forEach((fn) => fn());
}
