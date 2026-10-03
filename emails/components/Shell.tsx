import { Body, Column, Container, Head, Html, Img, Link, Preview, Row, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";
import { brand, colors, fonts, webFonts } from "../theme";
import { Eyebrow } from "./ui";

export type ShellProps = {
  preview: string;
  eyebrow?: string;
  children: ReactNode;
  unsubscribeUrl?: string;
};

const fontFaceCss = webFonts
  .map(
    (font) =>
      `@font-face { font-family: '${font.family}'; font-style: normal; font-weight: ${font.weight}; mso-font-alt: '${font.msoAlt}'; src: url(${font.url}) format('${font.format}'); }`,
  )
  .join("\n");

const responsiveCss = `
  :root { color-scheme: light; supported-color-schemes: light; }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
  @media only screen and (max-width: 620px) {
    .swc-outer { padding: 0 !important; }
    .swc-card { border-left: 0 !important; border-right: 0 !important; }
    .swc-pad { padding-left: 24px !important; padding-right: 24px !important; }
    .swc-body { padding-top: 32px !important; padding-bottom: 12px !important; }
    .swc-title { font-size: 26px !important; line-height: 31px !important; }
    .swc-key { width: 104px !important; }
    .swc-hide-sm { display: none !important; }
  }
`;

export default function Shell({ preview, eyebrow, children, unsubscribeUrl }: ShellProps) {
  return (
    <Html lang="en-AU" dir="ltr">
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="format-detection" content="telephone=no, date=no, address=no, email=no" />
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss }} />
        <style dangerouslySetInnerHTML={{ __html: responsiveCss }} />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ margin: "0", backgroundColor: colors.lilac50, fontFamily: fonts.sans, color: colors.ink }}>
        <Section style={{ backgroundColor: colors.lilac50 }}>
          <Row>
            <Column className="swc-outer" style={{ padding: "40px 12px" }}>
              <Container
                className="swc-card"
                style={{
                  width: "100%",
                  maxWidth: "600px",
                  backgroundColor: colors.white,
                  border: `1px solid ${colors.line}`,
                  borderCollapse: "collapse",
                }}
              >
                <Section>
                  <Row>
                    <Column
                      style={{
                        height: "3px",
                        lineHeight: "3px",
                        fontSize: "0",
                        backgroundColor: colors.neon,
                        backgroundImage: `linear-gradient(90deg, ${colors.violet600} 0%, ${colors.neon} 45%, ${colors.violet300} 100%)`,
                      }}
                    >
                      &nbsp;
                    </Column>
                  </Row>
                </Section>

                <Section>
                  <Row>
                    <Column
                      className="swc-pad"
                      style={{ padding: "22px 48px", borderBottom: `1px solid ${colors.line}` }}
                    >
                      <table role="presentation" cellPadding={0} cellSpacing={0} border={0} width="100%">
                        <tbody>
                          <tr>
                            <td valign="middle" style={{ verticalAlign: "middle" }}>
                              <Link href={brand.url} style={{ textDecoration: "none", color: colors.ink }}>
                                <table role="presentation" cellPadding={0} cellSpacing={0} border={0}>
                                  <tbody>
                                    <tr>
                                      <td valign="middle" style={{ verticalAlign: "middle", paddingRight: "12px" }}>
                                        <Img
                                          src={brand.logo}
                                          width="32"
                                          height="35"
                                          alt=""
                                          style={{ display: "block", border: "0", outline: "none" }}
                                        />
                                      </td>
                                      <td
                                        valign="middle"
                                        style={{
                                          verticalAlign: "middle",
                                          fontFamily: fonts.display,
                                          fontSize: "18px",
                                          lineHeight: "22px",
                                          fontWeight: 700,
                                          letterSpacing: "-0.02em",
                                          color: colors.ink,
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        {brand.name}
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </Link>
                            </td>
                            <td
                              className="swc-hide-sm"
                              align="right"
                              valign="middle"
                              style={{
                                verticalAlign: "middle",
                                textAlign: "right",
                                fontFamily: fonts.mono,
                                fontSize: "11px",
                                lineHeight: "16px",
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                color: colors.muted,
                                whiteSpace: "nowrap",
                              }}
                            >
                              SYD <span style={{ color: colors.violet400 }}>{"//"}</span> AU
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </Column>
                  </Row>
                </Section>

                <Section>
                  <Row>
                    <Column className="swc-pad swc-body" style={{ padding: "44px 48px 20px" }}>
                      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
                      {children}
                    </Column>
                  </Row>
                </Section>

                <Section>
                  <Row>
                    <Column
                      className="swc-pad"
                      style={{
                        padding: "28px 48px 32px",
                        backgroundColor: colors.paper,
                        borderTop: `1px solid ${colors.line}`,
                      }}
                    >
                      <Text
                        style={{
                          margin: "0 0 2px",
                          fontFamily: fonts.display,
                          fontSize: "16px",
                          lineHeight: "22px",
                          fontWeight: 700,
                          letterSpacing: "-0.015em",
                          color: colors.ink,
                        }}
                      >
                        {brand.signature.name}
                      </Text>
                      <Text
                        style={{
                          margin: "0",
                          fontFamily: fonts.sans,
                          fontSize: "14px",
                          lineHeight: "21px",
                          color: colors.inkSoft,
                        }}
                      >
                        {brand.signature.title}
                        <br />
                        {brand.signature.org}
                      </Text>
                      <Text
                        style={{
                          margin: "14px 0 0",
                          fontFamily: fonts.mono,
                          fontSize: "11px",
                          lineHeight: "16px",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: colors.muted,
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            width: "5px",
                            height: "5px",
                            marginRight: "8px",
                            backgroundColor: colors.violet500,
                            verticalAlign: "1px",
                          }}
                        />
                        {brand.location}
                      </Text>
                      <Text
                        style={{
                          margin: "6px 0 0",
                          fontFamily: fonts.mono,
                          fontSize: "11px",
                          lineHeight: "16px",
                          letterSpacing: "0.06em",
                          color: colors.muted,
                        }}
                      >
                        <Link
                          href={`mailto:${brand.email}`}
                          style={{
                            color: colors.violet700,
                            textDecoration: "underline",
                            textDecorationColor: colors.violet300,
                            textUnderlineOffset: "3px",
                          }}
                        >
                          {brand.email}
                        </Link>
                      </Text>
                      <Text
                        style={{
                          margin: "18px 0 0",
                          paddingTop: "16px",
                          borderTop: `1px solid ${colors.line}`,
                          fontFamily: fonts.mono,
                          fontSize: "11px",
                          lineHeight: "22px",
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          color: colors.violet300,
                        }}
                      >
                        {brand.social.map((item, index) => (
                          <span key={item.href}>
                            {index > 0 ? (
                              <span style={{ color: colors.violet300 }}>
                                &nbsp;<span style={{ padding: "0 3px" }}>/</span>{" "}
                              </span>
                            ) : null}
                            <Link
                              href={item.href}
                              style={{
                                color: colors.violet700,
                                textDecoration: "underline",
                                textDecorationColor: colors.violet300,
                                textUnderlineOffset: "3px",
                                textTransform: item.label === brand.domain ? "none" : "uppercase",
                              }}
                            >
                              {item.label}
                            </Link>
                          </span>
                        ))}
                      </Text>
                      {unsubscribeUrl ? (
                        <Text
                          style={{
                            margin: "16px 0 0",
                            fontFamily: fonts.sans,
                            fontSize: "12px",
                            lineHeight: "18px",
                            color: colors.muted,
                          }}
                        >
                          You&apos;re receiving this because you subscribed to the {brand.name} newsletter.{" "}
                          <Link
                            href={unsubscribeUrl}
                            style={{ color: colors.violet700, textDecoration: "underline", textUnderlineOffset: "2px" }}
                          >
                            Unsubscribe
                          </Link>{" "}
                          any time.
                        </Text>
                      ) : null}
                    </Column>
                  </Row>
                </Section>
              </Container>
            </Column>
          </Row>
        </Section>
      </Body>
    </Html>
  );
}
