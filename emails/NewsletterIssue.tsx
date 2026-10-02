import { Link, Text } from "@react-email/components";
import Shell from "./components/Shell";
import { Lede, Paragraph, Title, styles } from "./components/ui";
import { colors, fonts } from "./theme";

export type NewsletterIssueItem = {
  title: string;
  summary: string;
  url: string;
};

export type NewsletterIssueProps = {
  title: string;
  intro: string;
  items: NewsletterIssueItem[];
  unsubscribeUrl: string;
};

export const subject = ({ title }: Pick<NewsletterIssueProps, "title">) => title;

export default function NewsletterIssue({ title, intro, items, unsubscribeUrl }: NewsletterIssueProps) {
  return (
    <Shell preview={intro} eyebrow="Newsletter — New issue" unsubscribeUrl={unsubscribeUrl}>
      <Title>{title}</Title>
      <Lede>{intro}</Lede>
      <table
        role="presentation"
        width="100%"
        cellPadding={0}
        cellSpacing={0}
        border={0}
        style={{
          width: "100%",
          borderCollapse: "collapse",
          borderBottom: `1px solid ${colors.line}`,
          margin: "12px 0 28px",
        }}
      >
        <tbody>
          {items.map((item, index) => (
            <tr key={`${index}-${item.url}`}>
              <td style={{ padding: "22px 0", borderTop: `1px solid ${colors.line}` }}>
                <Text
                  style={{
                    ...styles.monoLabel,
                    margin: "0 0 6px",
                    fontWeight: 700,
                    color: colors.violet600,
                  }}
                >
                  {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </Text>
                <Text
                  style={{
                    margin: "0 0 8px",
                    fontFamily: fonts.display,
                    fontSize: "20px",
                    lineHeight: "26px",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                  }}
                >
                  <Link href={item.url} style={{ color: colors.ink, textDecoration: "none" }}>
                    {item.title}
                  </Link>
                </Text>
                <Text style={{ ...styles.bodyText, margin: "0 0 12px", fontSize: "15px", lineHeight: "1.6" }}>
                  {item.summary}
                </Text>
                <Link
                  href={item.url}
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: "12px",
                    lineHeight: "18px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: colors.violet700,
                    textDecoration: "none",
                  }}
                >
                  Read more <span style={{ fontFamily: fonts.sans }}>→</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Paragraph>Thoughts on any of this? Reply to this email — it comes straight to Ove.</Paragraph>
    </Shell>
  );
}
