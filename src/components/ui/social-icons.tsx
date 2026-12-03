/** Iconos de marca inline para no depender de iconos de marca de terceros. */
export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.4v3.2h2.8V22h3.3Z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M16.6 3c.4 2.2 1.6 3.5 3.9 3.7v2.8c-1.4 0-2.7-.4-3.9-1.2v6.4c0 4-3.1 6.3-6.3 6.3-3.4 0-5.8-2.4-5.8-5.6 0-3.3 2.6-5.7 6.1-5.7.4 0 .8 0 1.2.1v3c-.4-.1-.8-.2-1.2-.2-1.8 0-3.1 1.1-3.1 2.8 0 1.6 1.2 2.7 2.9 2.7 1.8 0 3.1-1.2 3.1-3.4V3h3.1Z" />
    </svg>
  );
}
