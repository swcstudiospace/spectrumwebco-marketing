import { Button, Column, Heading, Hr, Link, Row, Section, Text } from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";
import { colors, fonts } from "../theme";

const bodyText: CSSProperties = {
  margin: "0 0 18px",
  fontFamily: fonts.sans,
  fontSize: "16px",
  lineHeight: "1.65",
  color: colors.inkSoft,
};

const monoLabel: CSSProperties = {
  fontFamily: fonts.mono,
  fontSize: "11px",
  lineHeight: "20px",
  fontWeight: 400,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: colors.muted,
};

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <Text
      style={{
        margin: "0 0 18px",
        fontFamily: fonts.mono,
        fontSize: "12px",
        lineHeight: "16px",
        fontWeight: 400,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: colors.violet600,
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: "7px",
          height: "7px",
          marginRight: "10px",
          backgroundColor: colors.violet600,
          verticalAlign: "1px",
        }}
      />
      {children}
    </Text>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Heading
      as="h1"
      className="swc-title"
      style={{
        margin: "0 0 18px",
        fontFamily: fonts.display,
        fontSize: "32px",
        lineHeight: "38px",
        fontWeight: 700,
        letterSpacing: "-0.03em",
        color: colors.ink,
      }}
    >
      {children}
    </Heading>
  );
}

export function Subheading({ children }: { children: ReactNode }) {
  return (
    <Heading
      as="h2"
      style={{
        margin: "32px 0 12px",
        fontFamily: fonts.display,
        fontSize: "19px",
        lineHeight: "26px",
        fontWeight: 700,
        letterSpacing: "-0.02em",
        color: colors.ink,
      }}
    >
      {children}
    </Heading>
  );
}

export function Paragraph({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <Text style={{ ...bodyText, ...style }}>{children}</Text>;
}

export function Lede({ children }: { children: ReactNode }) {
  return <Text style={{ ...bodyText, fontSize: "17px", color: colors.ink }}>{children}</Text>;
}

export function SmallPrint({ children }: { children: ReactNode }) {
  return (
    <Text style={{ ...bodyText, margin: "0 0 12px", fontSize: "13px", lineHeight: "1.6", color: colors.muted }}>
      {children}
    </Text>
  );
}

export function TextLink({ href, children, style }: { href: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <Link
      href={href}
      style={{
        color: colors.violet700,
        textDecoration: "underline",
        textDecorationColor: colors.violet300,
        textUnderlineOffset: "3px",
        ...style,
      }}
    >
      {children}
    </Link>
  );
}

export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button
      href={href}
      style={{
        display: "inline-block",
        padding: "16px 24px",
        backgroundColor: colors.violet600,
        border: `1px solid ${colors.violet400}`,
        borderRadius: "0",
        boxShadow: "0 10px 24px -12px rgba(113, 55, 234, 0.75)",
        fontFamily: fonts.mono,
        fontSize: "13px",
        lineHeight: "18px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        textDecoration: "none",
        color: colors.white,
      }}
    >
      {children}
      <span style={{ fontFamily: fonts.sans, fontWeight: 700 }}>&nbsp;&nbsp;→</span>
    </Button>
  );
}

export function Actions({ children, secondary }: { children: ReactNode; secondary?: ReactNode }) {
  return (
    <Section style={{ margin: "8px 0 28px" }}>
      <Row>
        <Column>
          {children}
          {secondary ? (
            <Text style={{ ...bodyText, margin: "16px 0 0", fontSize: "14px", lineHeight: "1.5" }}>{secondary}</Text>
          ) : null}
        </Column>
      </Row>
    </Section>
  );
}

export function FallbackUrl({ href }: { href: string }) {
  return (
    <Section style={{ margin: "0 0 24px" }}>
      <Row>
        <Column>
          <Text style={{ ...monoLabel, margin: "0 0 4px" }}>Button not working? Paste this into your browser</Text>
          <Text
            style={{
              margin: "0",
              fontFamily: fonts.mono,
              fontSize: "12px",
              lineHeight: "18px",
              color: colors.violet700,
              wordBreak: "break-all",
            }}
          >
            <Link href={href} style={{ color: colors.violet700, textDecoration: "none" }}>
              {href}
            </Link>
          </Text>
        </Column>
      </Row>
    </Section>
  );
}

export type DetailRow = { label: string; value: ReactNode };

export function Details({ rows }: { rows: DetailRow[] }) {
  const cell: CSSProperties = {
    padding: "12px 0",
    borderBottom: `1px solid ${colors.line}`,
    verticalAlign: "top",
  };
  return (
    <table
      role="presentation"
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      border={0}
      style={{ width: "100%", borderCollapse: "collapse", borderTop: `1px solid ${colors.line}`, margin: "4px 0 28px" }}
    >
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <td
              className="swc-key"
              width={140}
              valign="top"
              style={{ ...cell, ...monoLabel, width: "140px", paddingRight: "16px", lineHeight: "22px" }}
            >
              {row.label}
            </td>
            <td
              valign="top"
              style={{
                ...cell,
                fontFamily: fonts.sans,
                fontSize: "15px",
                lineHeight: "22px",
                color: colors.ink,
                wordBreak: "break-word",
              }}
            >
              {row.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Panel({
  label,
  children,
  tone = "lilac",
}: {
  label?: string;
  children: ReactNode;
  tone?: "lilac" | "white";
}) {
  return (
    <Section style={{ margin: "0 0 28px" }}>
      <Row>
        <Column
          style={{
            padding: "18px 20px",
            backgroundColor: tone === "lilac" ? colors.lilac50 : colors.white,
            border: `1px solid ${tone === "lilac" ? colors.lilac200 : colors.line}`,
            borderLeft: `3px solid ${colors.violet500}`,
          }}
        >
          {label ? <Text style={{ ...monoLabel, margin: "0 0 8px", color: colors.violet700 }}>{label}</Text> : null}
          {children}
        </Column>
      </Row>
    </Section>
  );
}

export function PanelText({ children }: { children: ReactNode }) {
  return (
    <Text style={{ ...bodyText, margin: "0", fontSize: "15px", lineHeight: "1.6", color: colors.ink }}>{children}</Text>
  );
}

export function MultiLine({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  return (
    <>
      {lines.map((line, index) => (
        <span key={index}>
          {index > 0 ? <br /> : null}
          {line}
        </span>
      ))}
    </>
  );
}

export type Step = { title: string; body: ReactNode };

export function Steps({ items }: { items: Step[] }) {
  return (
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
        margin: "4px 0 28px",
      }}
    >
      <tbody>
        {items.map((item, index) => (
          <tr key={item.title}>
            <td
              width={44}
              valign="top"
              style={{
                width: "44px",
                padding: "14px 0",
                borderTop: `1px solid ${colors.line}`,
                verticalAlign: "top",
                fontFamily: fonts.mono,
                fontSize: "12px",
                lineHeight: "22px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: colors.violet600,
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </td>
            <td valign="top" style={{ padding: "14px 0", borderTop: `1px solid ${colors.line}`, verticalAlign: "top" }}>
              <Text
                style={{
                  margin: "0 0 4px",
                  fontFamily: fonts.display,
                  fontSize: "16px",
                  lineHeight: "22px",
                  fontWeight: 700,
                  letterSpacing: "-0.015em",
                  color: colors.ink,
                }}
              >
                {item.title}
              </Text>
              <Text style={{ ...bodyText, margin: "0", fontSize: "15px", lineHeight: "1.6" }}>{item.body}</Text>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <Section style={{ margin: "0 0 28px" }}>
      <Row>
        <Column
          align="center"
          style={{
            padding: "20px 16px",
            backgroundColor: colors.lilac50,
            border: `1px dashed ${colors.violet400}`,
            textAlign: "center",
          }}
        >
          <Text style={{ ...monoLabel, margin: "0 0 6px", color: colors.violet700 }}>One-time code</Text>
          <Text
            style={{
              margin: "0",
              fontFamily: fonts.mono,
              fontSize: "30px",
              lineHeight: "38px",
              fontWeight: 700,
              letterSpacing: "0.3em",
              paddingLeft: "0.3em",
              color: colors.ink,
            }}
          >
            {children}
          </Text>
        </Column>
      </Row>
    </Section>
  );
}

export function Rule({ style }: { style?: CSSProperties }) {
  return <Hr style={{ margin: "8px 0 28px", borderTop: `1px solid ${colors.line}`, ...style }} />;
}

export const styles = { bodyText, monoLabel };
