import Shell from "./components/Shell";
import { Actions, Lede, Paragraph, PrimaryButton, Steps, TextLink, Title } from "./components/ui";
import { brand, firstName } from "./theme";

export type AccountWelcomeProps = {
  name?: string;
};

export const subject = "Welcome to Spectrum Web Co — your membership is live";

export default function AccountWelcome({ name }: AccountWelcomeProps) {
  const first = firstName(name);

  return (
    <Shell preview="Your membership is live. Here's what it unlocks." eyebrow="01 — Membership">
      <Title>{first ? `Welcome aboard, ${first}.` : "Welcome aboard."}</Title>
      <Lede>Your Spectrum Web Co membership is live. Here&apos;s what it unlocks.</Lede>
      <Steps
        items={[
          {
            title: "Members-only guides",
            body: "Practical, in-depth guides from the collective on building with AI and Web3.",
          },
          {
            title: "Private repository access",
            body: (
              <>
                Request access to our private repositories with your GitHub username from{" "}
                <TextLink href={brand.links.account}>your account page</TextLink>.
              </>
            ),
          },
          {
            title: "The newsletter, if you want it",
            body: (
              <>
                AI updates, trends and shipping notes, roughly once a month. It&apos;s optional: subscribe on{" "}
                <TextLink href={brand.url}>{brand.domain}</TextLink> whenever you like.
              </>
            ),
          },
        ]}
      />
      <Actions secondary={<TextLink href={brand.links.account}>Go to your account</TextLink>}>
        <PrimaryButton href={brand.links.guides}>Start with the guides</PrimaryButton>
      </Actions>
      <Paragraph>
        Questions, or something you&apos;d like us to write about? Reply to this email. It comes straight to Ove.
      </Paragraph>
    </Shell>
  );
}
