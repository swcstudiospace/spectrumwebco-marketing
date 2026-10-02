import { socials } from "@/lib/content";

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={className ? `social-links ${className}` : "social-links"}>
      {socials.map((s) => (
        <li key={s.href}>
          <a href={s.href} target="_blank" rel="me noopener noreferrer" className="social-links__link">
            <span className="social-links__label">{s.label}</span>
            <span className="social-links__handle">{s.handle}</span>
            <svg className="social-links__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
