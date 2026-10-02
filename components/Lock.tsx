export function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className ? `lock-icon ${className}` : "lock-icon"} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="3" y="7" width="10" height="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="7.25" y="9.5" width="1.5" height="2.2" fill="currentColor" />
    </svg>
  );
}
