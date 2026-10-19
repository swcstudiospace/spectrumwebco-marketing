import { AGENT } from "../convex/lib/site";
import Shell from "./components/Shell";
import { Actions, Details, FallbackUrl, Lede, Paragraph, PrimaryButton, SmallPrint, TextLink, Title } from "./components/ui";
import { firstName } from "./theme";

export type MeetingResourceProps = {
  name: string;
  planTitle: string;
  deckUrl: string;
  cardUrl?: string;
};

export const subject = ({ planTitle }: Pick<MeetingResourceProps, "planTitle">) => `Your ${planTitle} chapter deck`;

export default function MeetingResource({ name, planTitle, deckUrl, cardUrl }: MeetingResourceProps) {
  const first = firstName(name) ?? name;
  return (
    <Shell preview={`Your ${planTitle} deck is ready.`} eyebrow="Deck — Intro call">
      <Title>{`Your ${planTitle} deck, ${first}.`}</Title>
      <Lede>
        {AGENT} promised the {planTitle} chapter during your intro call. The deck is below, next to the draft card she
        kept while you talked.
      </Lede>
      <Details
        rows={[
          { label: "Chapter", value: planTitle },
          { label: "Deck", value: <TextLink href={deckUrl}>Open the deck</TextLink> },
          ...(cardUrl ? [{ label: "Draft notes", value: <TextLink href={cardUrl}>Open draft notes</TextLink> }] : []),
        ]}
      />
      <Actions>
        <PrimaryButton href={deckUrl}>Open the deck</PrimaryButton>
      </Actions>
      <FallbackUrl href={deckUrl} />
      {cardUrl ? (
        <Paragraph>
          Your draft notes from the call are still on this page. <TextLink href={cardUrl}>Open draft notes</TextLink>
        </Paragraph>
      ) : null}
      <SmallPrint>
        This deck is a draft, not a commitment. Ove confirms the plan in writing.
      </SmallPrint>
    </Shell>
  );
}
