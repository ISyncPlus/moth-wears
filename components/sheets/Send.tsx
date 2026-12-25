'use client';

import { useState } from 'react';
import { canEmail, canWhatsApp, emailLink, whatsAppLink } from '@/lib/messages';
import css from './Send.module.css';

/** Ways to get a written message to the shop. 'copy' is what's left when the shop hasn't filled in its number or email. */
export type Way = 'whatsapp' | 'email' | 'copy';
export type Message = { way: Way; subject: string; text: string };

export function send({ way, subject, text }: Message) {
  if (way === 'copy') return;
  const link = document.createElement('a');
  link.href = way === 'whatsapp' ? whatsAppLink(text) : emailLink(subject, text);
  if (way === 'whatsapp') { link.target = '_blank'; link.rel = 'noopener'; }
  link.click();
}

/** Which button sent the form? 'card' is only on the checkout page. */
export const wayOf = (e: React.FormEvent<HTMLFormElement>) => ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value as Way | 'card';

/** The buttons at the end of a form. Each sends the same message a different way. */
export function SendButtons({ quiet = false }: { quiet?: boolean }) {
  const main = `button${quiet ? ' quiet' : ''}`;
  if (!canWhatsApp() && !canEmail()) return <button type="submit" name="way" value="copy" className={main}>Write the message</button>;
  return (
    <>
      {canWhatsApp() && <button type="submit" name="way" value="whatsapp" className={main}>Send on WhatsApp</button>}
      {canEmail() && <button type="submit" name="way" value="email" className={canWhatsApp() ? 'button quiet' : main}>Send by email</button>}
    </>
  );
}

/** What happens next, once the message is written. */
export function Written({ message, children }: { message: Message; children?: React.ReactNode }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const { way, text } = message;
  const app = way === 'whatsapp' ? 'WhatsApp' : 'Your email app';
  return (
    <div className={css.written} role="status">
      {way === 'copy'
        ? <p>Nothing has been sent. This shop hasn’t added its WhatsApp number or email yet, so here’s the message it would get:</p>
        : <p>{app} should have opened with your message ready. <strong>Press send there</strong> and we’ll reply to confirm.</p>}
      <p className={css.text}>{text}</p>
      <div className={css.buttons}>
        {way !== 'copy' && <button type="button" className="button quiet" onClick={() => send(message)}>Open it again</button>}
        <button type="button" className="button quiet" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => setCopied(false))}>
          {copied ? 'Copied' : 'Copy the message'}
        </button>
        {children}
      </div>
      {copied === false && <p className="wrong">Your browser wouldn’t let us copy it. Select the text above instead.</p>}
    </div>
  );
}
