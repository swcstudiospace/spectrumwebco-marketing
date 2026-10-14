import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { JsonLd } from "@/components/JsonLd";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { AGENT } from "@/convex/lib/site";
import { booking } from "@/lib/content";
import { isDark } from "@/lib/rigs/states";
import { ORG_ID, pageSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ ...booking.seo, path: "/book" });

const labels = [
  { key: "host", text: `${AGENT} · Embedded video room` },
  { key: "pad", text: "30-min intro call" },
  { key: "slots", text: "Pick a time" },
  { key: "mast", text: "Invite on its way" },
];

const prepare = [
  "Your outcome, in one sentence",
  "Links: your product, a prototype or a job description",
  "Any hard dates or launches",
];

export default function BookPage() {
  return (
    <SpinePage rig="booth" mode="Holo booth" labels={labels} label={booking.title}>
      <JsonLd
        data={pageSchema({
          path: "/book",
          name: booking.seo.title,
          description: booking.seo.description,
          trail: [{ name: "Book a meeting", path: "/book" }],
          extra: { about: { "@id": ORG_ID } },
        })}
      />
      <IntroChapter scene="hero" chapter={booking.eyebrow} eyebrow={booking.eyebrow} title={booking.title}>
        <p className="lede" data-hero-item>
          {booking.intro}
        </p>
        <div className="actions" data-hero-item>
          <a href="#book" className="btn btn--primary">
            <span className="btn__label">Pick a time</span>
            <svg className="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M8 3v10M4 9l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <ButtonLink href="/contact" variant="secondary">
            Send a message instead
          </ButtonLink>
        </div>
      </IntroChapter>

      <Chapter scene="host" chapter={booking.host.eyebrow} dark={isDark("booth", "host")}>
        <p className="eyebrow" data-reveal>
          {booking.host.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {booking.host.title}
        </h2>
        <p className="body-copy" data-reveal>
          {booking.host.body}
        </p>
        <ul className="tick-blocks" data-reveal>
          {booking.host.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="details" chapter="Prepare" dark={isDark("booth", "details")}>
        <p className="eyebrow" data-reveal>
          Before you book
        </p>
        <h2 className="chapter__title" data-split>
          Five minutes of prep.
        </h2>
        <ul className="tick-blocks" data-reveal>
          {prepare.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="back-link" data-reveal>
          <Link href="/guides/ai-hosted-intro-call" className="text-link">
            Read the members’ guide to intro calls
          </Link>
        </p>
      </Chapter>

      <Chapter scene="slot" id="book" chapter={booking.slot.eyebrow} wide bento dark={isDark("booth", "slot")}>
        <p className="eyebrow" data-reveal>
          {booking.slot.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {booking.slot.title}
        </h2>
        <BookingFlow />
      </Chapter>

      <Chapter scene="confirm" chapter={booking.next.eyebrow} dark={isDark("booth", "confirm")}>
        <p className="eyebrow" data-reveal>
          {booking.next.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {booking.next.title}
        </h2>
        <ol className="steps-list" data-reveal>
          {booking.next.points.map((p, n) => (
            <li key={p}>
              <span className="steps-list__num">{String(n + 1).padStart(2, "0")}</span>
              {p}
            </li>
          ))}
        </ol>
      </Chapter>

      <Chapter scene="next" chapter="Prefer to write?" dark={isDark("booth", "next")}>
        <p className="eyebrow" data-reveal>
          Prefer to write?
        </p>
        <h2 className="chapter__title" data-split>
          Send us a message.
        </h2>
        <p className="body-copy" data-reveal>
          Tell us what you need and whether you’d like a reply by email or a call.
        </p>
        <div className="actions" data-reveal>
          <ButtonLink href="/contact" variant="light">
            Talk to us
          </ButtonLink>
        </div>
      </Chapter>
      <Outro scene="next" />
    </SpinePage>
  );
}
