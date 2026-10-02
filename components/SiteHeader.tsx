"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LockIcon } from "@/components/Lock";
import { Logo } from "@/components/Logo";
import { nav, site } from "@/lib/content";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  return (
    <header className="site-header" data-header>
      <div className="site-header__bar">
        <Logo />
        <span className="site-header__tagline">{site.tagline}</span>
        <nav className="site-nav" aria-label="Primary">
          <ul className="site-nav__list" id="site-nav-list" data-nav-list>
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={item.locked ? "site-nav__link site-nav__link--locked" : "site-nav__link"}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                  {item.locked ? (
                    <>
                      <LockIcon className="site-nav__lock" />
                      <span className="visually-hidden"> (members only)</span>
                    </>
                  ) : null}
                </Link>
              </li>
            ))}
            <li className="site-nav__cta-item">
              <Link
                href={site.cta.primary.href}
                className="btn btn--primary btn--sm"
                aria-current={isActive(pathname, site.cta.primary.href) ? "page" : undefined}
              >
                <span className="btn__label">{site.cta.primary.label}</span>
              </Link>
            </li>
          </ul>
          <button
            type="button"
            className="site-nav__toggle"
            aria-expanded="false"
            aria-controls="site-nav-list"
            data-nav-toggle
          >
            <span className="visually-hidden">Menu</span>
            <span className="site-nav__toggle-bar" />
            <span className="site-nav__toggle-bar" />
          </button>
        </nav>
      </div>
    </header>
  );
}
