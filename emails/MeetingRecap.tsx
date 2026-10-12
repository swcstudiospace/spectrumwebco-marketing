import { Column, Row, Section, Text } from "@react-email/components";
import type { Recap } from "../convex/lib/recap";
import { AGENT } from "../convex/lib/site";
import Shell from "./components/Shell";
import {
  Actions,
  Details,
  MultiLine,
  Panel,
  PanelText,
  Paragraph,
  PrimaryButton,
  SmallPrint,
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

export type MeetingRecapExcerpt = {
  label: string;
  quotes: string[];
};

export type MeetingRecapProps = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  topic: string;
  notes?: string;
  when: string;
  transcript: MeetingRecapTurn[];
  analysis?: Recap;
  excerpts?: MeetingRecapExcerpt[];
  questions?: string[];
  hostSummary?: string;
  fallbackReason?: string;
  perceptionAnalysis?: string;
  card?: {
    candidateArchitecture?: string;
    firstSlice?: string;
    openQuestion?: string;
    askNext?: string;
    splitA?: string;
    splitB?: string;
    voiceUrl?: string;
    observedOnScreen?: string;
    preferredContact?: string;
    preferredTimes?: string;
    confirmed?: string;
    chosenShape?: string;
  };
  channel?: "voice";
};

export const subject = ({ name, topic, channel }: Pick<MeetingRecapProps, "name" | "topic" | "channel">) =>
  `${channel === "voice" ? "Voice follow-up recap" : "Intro call recap"}: ${name} — ${topic}`;

export const VOICE_NOTE = "This recap covers the audio-only follow-up session, not the intro call.";

const NOT_DISCUSSED = "Not discussed";

function Numbered({ items }: { items: string[] }) {
  return (
    <Section style={{ margin: "0 0 28px" }}>
      {items.map((item, index) => (
        <Row key={index}>
          <Column style={{ padding: "10px 0", borderBottom: `1px solid ${colors.line}` }}>
            <Text style={{ ...styles.bodyText, margin: "0", fontSize: "15px", lineHeight: "1.6", color: colors.ink }}>
              <span style={{ ...styles.monoLabel, fontWeight: 700, color: colors.violet600 }}>
                {String(index + 1).padStart(2, "0")}
              </span>
              &nbsp;&nbsp;{item}
            </Text>
          </Column>
        </Row>
      ))}
    </Section>
  );
}

export default function MeetingRecap({
  name,
  email,
  phone,
  company,
  topic,
  notes,
  when,
  transcript,
  analysis,
  excerpts = [],
  questions = [],
  hostSummary,
  fallbackReason,
  perceptionAnalysis,
  card,
  channel,
}: MeetingRecapProps) {
  const first = firstName(name) ?? name;
  const turns = transcript.filter((turn) => turn.content.trim().length > 0);
  const visitorTurns = turns.filter((turn) => turn.role === "user").length;
  const voice = channel === "voice";
  const session = voice ? "voice follow-up" : "intro call";
  const replyHref = `mailto:${email}?subject=${encodeURIComponent(`Following up on your ${session}`)}`;
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined;
  const followUps = analysis ? (analysis.questions ?? []) : questions;

  return (
    <Shell
      preview={`${name}${company ? ` (${company})` : ""} · ${topic} · ${analysis?.summary ?? `${turns.length} messages transcribed`}`}
      eyebrow={voice ? "Recap — Voice follow-up" : "Recap — Intro call"}
    >
      <Title>{`${voice ? "Voice follow-up recap" : "Intro call recap"}: ${first}`}</Title>
      {voice ? <Paragraph>{VOICE_NOTE}</Paragraph> : null}
      <Paragraph>
        {analysis
          ? `${AGENT} has wrapped up the ${session} with ${first}. Below is a structured recap generated from the transcript, then the full transcript, ready for your personal follow-up.`
          : `${AGENT} has wrapped up the ${session} with ${first}. No summary came through for this one, so below are key excerpts matched automatically from what ${first} said, the gaps to cover, and the full transcript.`}
      </Paragraph>
      <Details
        rows={[
          { label: "Visitor", value: name },
          ...(company ? [{ label: "Company", value: company }] : []),
          { label: "Email", value: <TextLink href={`mailto:${email}`}>{email}</TextLink> },
          ...(phone && phoneHref ? [{ label: "Phone", value: <TextLink href={phoneHref}>{phone}</TextLink> }] : []),
          { label: "Topic", value: topic },
          { label: "When", value: when },
          { label: "Transcript", value: `${turns.length} messages · ${visitorTurns} from ${first}` },
        ]}
      />
      <Actions>
        <PrimaryButton href={replyHref}>Follow up with {first}</PrimaryButton>
      </Actions>
      {perceptionAnalysis?.trim() ? (
        <>
          <Subheading>What Ming noticed</Subheading>
          <Panel label="From the room">
            <PanelText>{perceptionAnalysis.trim()}</PanelText>
          </Panel>
        </>
      ) : null}
      {analysis ? (
        <>
          {analysis.summary ? (
            <Panel label="In one line">
              <PanelText>{analysis.summary}</PanelText>
            </Panel>
          ) : null}
          <Subheading>Recap</Subheading>
          <Details
            rows={[
              { label: "Who", value: analysis.who ?? NOT_DISCUSSED },
              { label: "What they want", value: analysis.goals ?? NOT_DISCUSSED },
              { label: "Users", value: analysis.users ?? NOT_DISCUSSED },
              { label: "Current state", value: analysis.currentState ?? NOT_DISCUSSED },
              { label: "Constraints", value: analysis.constraints ?? NOT_DISCUSSED },
              { label: "Timeline", value: analysis.timeline ?? NOT_DISCUSSED },
              { label: "Budget range", value: analysis.budget ?? "Not volunteered" },
              { label: "Decision makers", value: analysis.decisionMakers ?? NOT_DISCUSSED },
              { label: "Risks", value: analysis.risks ?? NOT_DISCUSSED },
              { label: "Next step", value: analysis.nextStep ?? NOT_DISCUSSED },
            ]}
          />
          {analysis.candidateArchitecture || analysis.firstSlice ? (
            <>
              <Subheading>Draft proposal</Subheading>
              <Details
                rows={[
                  { label: "Candidate architecture (draft)", value: analysis.candidateArchitecture ?? NOT_DISCUSSED },
                  { label: "First slice (draft)", value: analysis.firstSlice ?? NOT_DISCUSSED },
                ]}
              />
              <SmallPrint>
                {AGENT}&apos;s draft from the call, not a commitment: Ove confirms the architecture and scope in writing.
              </SmallPrint>
            </>
          ) : null}
          {followUps.length ? (
            <>
              <Subheading>Follow-up questions</Subheading>
              <Numbered items={followUps} />
            </>
          ) : null}
          <SmallPrint>
            Generated by Tavus from the transcript after the call ended. Budget is only ever what {first} volunteered;
            nothing is estimated. Check anything important against the transcript before you reply.
          </SmallPrint>
        </>
      ) : (
        <>
          <Panel label="No summary">
            <PanelText>
              {fallbackReason ?? "Tavus's post-call analysis wasn't available"}. The excerpts below are keyword matches
              from {first}&apos;s own words, not a summary, so read the transcript before you reply.
            </PanelText>
          </Panel>
          {hostSummary ? (
            <Panel label={`${AGENT}'s summary on the call`} tone="white">
              <PanelText>{hostSummary}</PanelText>
            </Panel>
          ) : null}
          <Subheading>Key excerpts</Subheading>
          {excerpts.length ? (
            <Details
              rows={excerpts.map((excerpt) => ({
                label: excerpt.label,
                value: <MultiLine text={excerpt.quotes.map((quote) => `“${quote}”`).join("\n")} />,
              }))}
            />
          ) : (
            <Paragraph>Nothing matched automatically. The transcript below has everything that was said.</Paragraph>
          )}
          {followUps.length ? (
            <>
              <Subheading>Gaps to cover in your follow-up</Subheading>
              <Numbered items={followUps} />
            </>
          ) : null}
        </>
      )}

      {card && (card.candidateArchitecture || card.firstSlice || card.openQuestion || card.askNext || card.splitA || card.splitB || card.voiceUrl || card.observedOnScreen || card.preferredContact || card.preferredTimes || card.confirmed || card.chosenShape) ? (
        <>
          <Subheading>Draft card</Subheading>
          <Details
            rows={[
              ...(card.candidateArchitecture ? [{ label: "Candidate architecture", value: card.candidateArchitecture }] : []),
              ...(card.firstSlice ? [{ label: "First slice", value: card.firstSlice }] : []),
              ...(card.openQuestion ? [{ label: "Open question", value: card.openQuestion }] : []),
              ...(card.confirmed ? [{ label: "You confirmed", value: card.confirmed }] : []),
              ...(card.chosenShape ? [{ label: "Chosen shape", value: card.chosenShape }] : []),
              ...(card.askNext ? [{ label: "Ask next", value: card.askNext }] : []),
              ...(card.splitA ? [{ label: "Position", value: card.splitA }] : []),
              ...(card.splitB ? [{ label: "Other position", value: card.splitB }] : []),
              ...(card.voiceUrl ? [{ label: "Voice room", value: <TextLink href={card.voiceUrl}>Voice room</TextLink> }] : []),
              ...(card.observedOnScreen ? [{ label: "Seen on screen", value: card.observedOnScreen }] : []),
              ...(card.preferredContact || card.preferredTimes
                ? [
                    {
                      label: "Follow-up",
                      value: [card.preferredContact && `by ${card.preferredContact}`, card.preferredTimes].filter(Boolean).join(" "),
                    },
                  ]
                : []),
            ]}
          />
          <SmallPrint>From the draft card {AGENT} kept during the call. Not a commitment. Not a phone call.</SmallPrint>
        </>
      ) : null}

      {notes?.trim() ? (
        <Panel label="Their booking notes">
          <PanelText>
            <MultiLine text={notes.trim()} />
          </PanelText>
        </Panel>
      ) : null}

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
                    {visitor ? name : AGENT}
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
