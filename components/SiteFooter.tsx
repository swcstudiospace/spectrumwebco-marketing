import Link from "next/link";
import { LockIcon } from "@/components/Lock";
import { LogoCube } from "@/components/Logo";
import { NewsletterForm } from "@/components/NewsletterForm";
import { footer, site, type NavItem } from "@/lib/content";

function FooterLink({ item }: { item: NavItem }) {
  if (item.href.startsWith("http")) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer">
        {item.label}
      </a>
    );
  }
  return (
    <Link href={item.href} className={item.locked ? "site-footer__locked" : undefined}>
      {item.label}
      {item.locked ? (
        <>
          <LockIcon className="site-footer__lock" />
          <span className="visually-hidden"> (members only)</span>
        </>
      ) : null}
    </Link>
  );
}

export function SiteFooter() {
  const columns = [footer.primary, footer.members, footer.social, footer.legal];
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
            </div>
          </div>
        </div>
        <nav className="site-footer__cols" aria-label="Footer">
          {columns.map((items, n) => (
            <ul key={n} className="site-footer__list">
              {items.map((item) => (
                <li key={item.href}>
                  <FooterLink item={item} />
                </li>
              ))}
            </ul>
          ))}
        </nav>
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
