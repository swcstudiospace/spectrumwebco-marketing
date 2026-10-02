import { ButtonLink } from "@/components/ButtonLink";
import { IntroChapter, SpinePage } from "@/components/Spine";

export default function NotFound() {
  return (
    <SpinePage rig="vault" mode="Ledger vault" labels={[{ key: "door", text: "Nothing filed here" }]} label="Page not found">
      <IntroChapter scene="hero" chapter="Not found" eyebrow="404" title="This part isn’t in the engine.">
        <div className="actions" data-hero-item>
          <ButtonLink href="/">Back home</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Talk to us
          </ButtonLink>
        </div>
      </IntroChapter>
    </SpinePage>
  );
}
