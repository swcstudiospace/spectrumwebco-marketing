import { Column, Row, Section, Text } from "@react-email/components";
import Shell from "./components/Shell";
import {
  Actions,
  Details,
  MultiLine,
  Paragraph,
  PrimaryButton,
  Subheading,
  TextLink,
  Title,
  styles,
} from "./components/ui";
import { colors, firstName, fonts } from "./theme";

export type MeetingRecapTurn = {
  role: "user" | "assistant";
  content: string;
};

export type MeetingRecapProps = {
  name: string;
  email: string;
  topic: string;
  when: string;
  transcript: MeetingRecapTurn[];
};

export const subject = ({ name, topic }: Pick<MeetingRecapProps, "name" | "topic">) =>
  `Intro call recap: ${name} — ${topic}`;

export default function MeetingRecap({ name, email, topic, when, transcript }: MeetingRecapProps) {
  const first = firstName(name) ?? name;
  const turns = transcript.filter((turn) => turn.content.trim().length > 0);
  const visitorTurns = turns.filter((turn) => turn.role === "user").length;
  const replyHref = `mailto:${email}?subject=${encodeURIComponent("Following up on your intro call")}`;

  return (
    <Shell preview={`${name} · ${topic} · ${turns.length} messages transcribed`} eyebrow="Recap — Intro call">
      <Title>Intro call recap: {first}</Title>
      <Paragraph>
        The AI host has wrapped up the call with {first}. The full transcript is below, ready for your personal
        follow-up.
      </Paragraph>
      <Details
        rows={[
          { label: "Visitor", value: name },
          { label: "Email", value: <TextLink href={`mailto:${email}`}>{email}</TextLink> },
          { label: "Topic", value: topic },
          { label: "When", value: when },
          { label: "Transcript", value: `${turns.length} messages · ${visitorTurns} from ${first}` },
        ]}
      />
      <Actions>
        <PrimaryButton href={replyHref}>Follow up with {first}</PrimaryButton>
      </Actions>
      <Subheading>Transcript</Subheading>
      {turns.length === 0 ? (
        <Paragraph>No transcript was captured for this call.</Paragraph>
      ) : (
        <Section style={{ margin: "0 0 28px" }}>
          {turns.map((turn, index) => {
            const visitor = turn.role === "user";
            return (
              <Row key={index}>
                <Column
                  style={{
                    padding: "12px 16px 13px",
                    backgroundColor: visitor ? colors.lilac50 : colors.white,
                    borderLeft: `3px solid ${visitor ? colors.violet500 : colors.lilac200}`,
                    borderBottom: `1px solid ${colors.line}`,
                  }}
                >
                  <Text
                    style={{
                      ...styles.monoLabel,
                      margin: "0 0 4px",
                      fontSize: "10px",
                      lineHeight: "16px",
                      fontWeight: 700,
                      color: visitor ? colors.violet700 : colors.muted,
                    }}
                  >
                    {visitor ? name : "AI host"}
                    <span style={{ color: colors.violet300, fontWeight: 400 }}>
                      &nbsp;&nbsp;{String(index + 1).padStart(2, "0")}
                    </span>
                  </Text>
                  <Text
                    style={{
                      margin: "0",
                      fontFamily: fonts.sans,
                      fontSize: "15px",
                      lineHeight: "1.6",
                      color: visitor ? colors.ink : colors.inkSoft,
                    }}
                  >
                    <MultiLine text={turn.content.trim()} />
                  </Text>
                </Column>
              </Row>
            );
          })}
        </Section>
      )}
      <Paragraph>
        {first} was told you&apos;d follow up personally. Reach them at <TextLink href={replyHref}>{email}</TextLink>.
      </Paragraph>
    </Shell>
  );
}
