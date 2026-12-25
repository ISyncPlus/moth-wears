const line = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const icons = {
  tee: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8.3 3.2c.5 1.7 2 2.8 3.7 2.8s3.2-1.1 3.7-2.8c.1-.3.4-.4.7-.3l4 1.5c.3.1.6.4.7.7l1.6 4.1c.2.5 0 1-.5 1.2l-2.7 1.2c-.3.1-.5.4-.5.7v7.4c0 .8-.6 1.4-1.4 1.4H6.4c-.8 0-1.4-.6-1.4-1.4v-7.4c0-.3-.2-.6-.5-.7l-2.7-1.2c-.5-.2-.7-.7-.5-1.2l1.6-4.1c.1-.3.4-.6.7-.7l4-1.5c.3-.1.6 0 .7.3Z" />
    </svg>
  ),
  hanger: (
    <svg {...line}>
      <path d="M9.6 6.7a2.4 2.4 0 1 1 3.7 2c-.8.5-1.3 1-1.3 1.9v.5" />
      <path d="M12 11.1 3.3 16.4c-1 .6-.6 2.1.6 2.1h16.2c1.2 0 1.6-1.5.6-2.1L12 11.1Z" />
    </svg>
  ),
  bag: (
    <svg {...line}>
      <path d="M5.7 8.4h12.6c.7 0 1.2.5 1.3 1.2l.9 9.2c.1 1-.7 1.9-1.7 1.9H5.2c-1 0-1.8-.9-1.7-1.9l.9-9.2c.1-.7.6-1.2 1.3-1.2Z" />
      <path d="M8.3 11.3V7.1a3.7 3.7 0 0 1 7.4 0v4.2" />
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
  menu: <svg {...line}><path d="M4 8.5h16M4 15.5h16" /></svg>,
  close: <svg {...line}><path d="m6 6 12 12M18 6 6 18" /></svg>,
  minus: <svg {...line}><path d="M6 12h12" /></svg>,
  plus: <svg {...line}><path d="M6 12h12M12 6v12" /></svg>,
  left: <svg {...line} strokeWidth={2.6}><path d="m15 4.5-7.5 7.5 7.5 7.5" /></svg>,
  right: <svg {...line} strokeWidth={2.6}><path d="m9 4.5 7.5 7.5L9 19.5" /></svg>,
};
