import Shell from "./components/Shell";
import { Actions, Details, Lede, Paragraph, PrimaryButton, Steps, Title } from "./components/ui";
import { brand } from "./theme";

export type RepoAccessReceivedProps = {
  githubUsername: string;
};

export const subject = "We've received your repository access request";

export default function RepoAccessReceived({ githubUsername }: RepoAccessReceivedProps) {
  const handle = githubUsername.replace(/^@/, "");

  return (
    <Shell preview={`Your request for @${handle} is in the queue for review.`} eyebrow="Members — Repo access">
      <Title>Request received.</Title>
      <Lede>Thanks. Your request to access our private repositories is in, and Ove reviews each one personally.</Lede>
      <Details
        rows={[
          { label: "GitHub", value: `@${handle}` },
          { label: "Status", value: "Pending review" },
        ]}
      />
      <Steps
        items={[
          {
            title: "We review your request",
            body: "We check the details against your membership before granting access.",
          },
          {
            title: "GitHub sends an invitation",
            body: `Once approved, you'll get an invite to the swcstudiospace organisation at the email linked to @${handle}.`,
          },
          {
            title: "Accept and you're in",
            body: "Accept the invite on GitHub and the private repositories will appear in your account.",
          },
        ]}
      />
      <Actions>
        <PrimaryButton href={brand.links.account}>View your account</PrimaryButton>
      </Actions>
      <Paragraph>
        Used the wrong GitHub username? Reply to this email with the right one and we&apos;ll sort it.
      </Paragraph>
    </Shell>
  );
}
