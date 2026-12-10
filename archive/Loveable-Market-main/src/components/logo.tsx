export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-primary" />
      <rect x="7" y="9" width="4" height="14" rx="1" className="fill-primary-foreground" />
      <rect x="14" y="9" width="4" height="14" rx="1" className="fill-primary-foreground" />
      <rect x="21" y="9" width="4" height="14" rx="1" className="fill-primary-foreground" />
    </svg>
  );
}
