const line = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const icons = {
  tee: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8.3 3.2c.5 1.7 2 2.8 3.7 2.8s3.2-1.1 3.7-2.8c.1-.3.4-.4.7-.3l4 1.5c.3.1.6.4.7.7l1.6 4.1c.2.5 0 1-.5 1.2l-2.7 1.2c-.3.1-.5.4-.5.7v7.4c0 .8-.6 1.4-1.4 1.4H6.4c-.8 0-1.4-.6-1.4-1.4v-7.4c0-.3-.2-.6-.5-.7l-2.7-1.2c-.5-.2-.7-.7-.5-1.2l1.6-4.1c.1-.3.4-.6.7-.7l4-1.5c.3-.1.6 0 .7.3Z" />
    </svg>
  ),
  cart: (
    <svg {...line}>
      <path d="M2.8 4h1.9c.5 0 .9.3 1 .8l2 9.7c.1.6.6 1 1.2 1h8.6c.5 0 1-.4 1.1-.9l1.6-6.3c.1-.4-.2-.8-.6-.8H6.3" />
      <circle cx="9.6" cy="19.4" r="1.3" /><circle cx="16.8" cy="19.4" r="1.3" />
    </svg>
  ),
  calendar: (
    <svg {...line}>
      <rect x="3.8" y="5.2" width="16.4" height="15" rx="2.8" />
      <path d="M3.8 10.2h16.4M8.3 3.4v3.4M15.7 3.4v3.4" />
    </svg>
  ),
  profile: (
    <svg {...line}>
      <circle cx="12" cy="8.2" r="3.9" />
      <path d="M4.6 20.2c.8-3.6 3.8-5.6 7.4-5.6s6.6 2 7.4 5.6" />
    </svg>
  ),
};
