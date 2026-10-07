import Link from "next/link";
import { FooterIcon, SocialIcon } from "@/components/FooterIcons";
import { MemberLink } from "@/components/MemberLock";
import { LogoCube } from "@/components/Logo";
import { NewsletterForm } from "@/components/NewsletterForm";
import { footer, site, type NavItem } from "@/lib/content";

function FooterLink({ item }: { item: NavItem }) {
  if (item.locked) {
    return <MemberLink href={item.href} label={item.label} lockedClassName="site-footer__locked" lockClassName="site-footer__lock" />;
  }
  return <Link href={item.href}>{item.label}</Link>;
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link href="/" className="site-footer__home" aria-hidden="true" tabIndex={-1}>
            <LogoCube className="site-footer__mark" />
          </Link>
          <div>
            <p className="site-footer__name">
              <Link href="/" className="site-footer__home-link">
                {site.brand}
              </Link>
            </p>
            <p className="site-footer__tagline">{site.tagline}</p>
            <p className="site-footer__tagline">{site.location}</p>
            <div className="site-footer__signup">
              <p className="site-footer__signup-title">{footer.newsletter.title}</p>
              <p className="site-footer__tagline">{footer.newsletter.line}</p>
              <NewsletterForm source="footer" compact />
              <p className="site-footer__legal">
                {footer.legal.map((item, n) => (
                  <span key={item.href}>
                    {n ? " & " : ""}
                    <Link href={item.href}>{item.label}</Link>
                  </span>
                ))}
              </p>
            </div>
          </div>
        </div>
        <div className="site-footer__nav">
          <nav className="site-footer__cols" aria-label="Footer">
            {footer.columns.map((items, n) => (
              <ul key={n} className="site-footer__list">
                {items.map((item) => (
                  <li key={item.href} className="site-footer__item">
                    <FooterIcon name={item.icon} />
                    <FooterLink item={item} />
                  </li>
                ))}
              </ul>
            ))}
          </nav>
          <ul className="site-footer__social" aria-label="Social">
            {footer.social.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="site-footer__social-link" aria-label={`${site.brand} on ${s.label}`}>
                  <SocialIcon name={s.key} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="site-footer__base">
        <span>
          © {new Date().getFullYear()} {site.brand} · <a href={`mailto:${site.email}`}>{site.email}</a>
        </span>
        <span className="site-footer__coords" aria-hidden="true">
          x 03 · y 03 · z 03
        </span>
      </div>
    </footer>
  );
}
