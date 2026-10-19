import Shell from "./components/Shell";
import { Actions, Details, FallbackUrl, Lede, Paragraph, PrimaryButton, SmallPrint, TextLink, Title } from "./components/ui";
import { firstName } from "./theme";

export type MeetingCardLinkProps = {
  name: string;
  cardUrl: string;
};

export const subject = "Your draft notes link";

export default function MeetingCardLink({ name, cardUrl }: MeetingCardLinkProps) {
  const first = firstName(name) ?? name;
  return (
    <Shell preview={`Your draft notes are ready, ${first}.`} eyebrow="Notes — Intro call">
      <Title>{`Your draft notes, ${first}.`}</Title>
      <Lede>
        Ming kept these notes while you talked. They are a draft Ove confirms in writing.
      </Lede>
      <Details rows={[{ label: "Draft notes", value: <TextLink href={cardUrl}>Open draft notes</TextLink> }]} />
      <Actions>
        <PrimaryButton href={cardUrl}>Open draft notes</PrimaryButton>
      </Actions>
      <FallbackUrl href={cardUrl} />
      <Paragraph>
        Reply to this email if a line needs correcting. Ove reads every reply.
      </Paragraph>
      <SmallPrint>
        These notes are a draft, not a commitment. Ove confirms the plan in writing.
      </SmallPrint>
    </Shell>
  );
}
