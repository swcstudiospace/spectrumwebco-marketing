import Shell from "./components/Shell";
import { Actions, Lede, Paragraph, PrimaryButton, Steps, Title } from "./components/ui";
import { brand } from "./theme";

export type NewsletterWelcomeProps = {
  unsubscribeUrl: string;
};

export const subject = "You're in — welcome to the Spectrum Web Co newsletter";

export default function NewsletterWelcome({ unsubscribeUrl }: NewsletterWelcomeProps) {
  return (
    <Shell
      preview="You're confirmed. Here's what lands in your inbox, roughly once a month."
      eyebrow="02 — Newsletter"
      unsubscribeUrl={unsubscribeUrl}
    >
      <Title>You&apos;re on the list.</Title>
      <Lede>Thanks for confirming. Here&apos;s what to expect from us.</Lede>
      <Steps
        items={[
          {
            title: "SI updates",
            body: "The models, tools and techniques we're actually using in client work, and which ones are worth your time.",
          },
          {
            title: "Trends",
            body: "Where SI and Web3 software is heading, and what it means for teams building products in Australia.",
          },
          {
            title: "Shipping notes",
            body: "What the collective has built and launched lately, including what we learnt along the way.",
          },
        ]}
      />
      <Paragraph>
        It arrives roughly once a month, and only when there&apos;s something worth saying. Until the next one, the
        archive is on the blog.
      </Paragraph>
      <Actions>
        <PrimaryButton href={brand.links.blog}>Read the blog</PrimaryButton>
      </Actions>
      <Paragraph>Got a topic you want us to dig into? Hit reply and tell us.</Paragraph>
    </Shell>
  );
}
