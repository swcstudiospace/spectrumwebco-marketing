import Shell from "./components/Shell";
import {
  Actions,
  Details,
  MultiLine,
  Panel,
  PanelText,
  Paragraph,
  PrimaryButton,
  TextLink,
  Title,
} from "./components/ui";
import { brand } from "./theme";

export type RepoAccessRequestedProps = {
  email: string;
  githubUsername: string;
  note?: string;
};

export const subject = ({ githubUsername }: Pick<RepoAccessRequestedProps, "githubUsername">) =>
  `Repo access request: @${githubUsername.replace(/^@/, "")}`;

export default function RepoAccessRequested({ email, githubUsername, note }: RepoAccessRequestedProps) {
  const handle = githubUsername.replace(/^@/, "");
  const profileUrl = `https://github.com/${encodeURIComponent(handle)}`;
  const peopleUrl = `${brand.links.githubOrg.replace("github.com/", "github.com/orgs/")}/people`;

  return (
    <Shell preview={`@${handle} (${email}) wants access to the private repositories.`} eyebrow="Inbound — Repo access">
      <Title>@{handle} wants repo access</Title>
      <Paragraph>
        A member has requested access to the private repositories from their account page. They&apos;ve been told their
        request is pending review.
      </Paragraph>
      <Details
        rows={[
          { label: "Member", value: <TextLink href={`mailto:${email}`}>{email}</TextLink> },
          { label: "GitHub", value: <TextLink href={profileUrl}>@{handle}</TextLink> },
        ]}
      />
      {note?.trim() ? (
        <Panel label="Their note">
          <PanelText>
            <MultiLine text={note.trim()} />
          </PanelText>
        </Panel>
      ) : null}
      <Actions secondary={<TextLink href={peopleUrl}>Manage organisation members</TextLink>}>
        <PrimaryButton href={profileUrl}>Review GitHub profile</PrimaryButton>
      </Actions>
    </Shell>
  );
}
