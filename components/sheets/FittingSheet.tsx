'use client';

import { useMemo, useState } from 'react';
import { calendarFile, dayKey, dayName, openDays, openTimes } from '@/lib/fittings';
import { sizeFor } from '@/lib/fit';
import { colourPicked, pieces } from '@/lib/look';
import { fittingText } from '@/lib/messages';
import { oneSize, picture } from '@/lib/products';
import { look, measurements, sheet } from '@/lib/state';
import { store } from '@/lib/store';
import { send, SendButtons, wayOf, Written, type Message, type Way } from './Send';
import { Sheet } from './Sheet';
import css from './FittingSheet.module.css';

export function FittingSheet() {
  // the form is only made when somebody opens it: the days in it depend on today
  const open = sheet.use() === 'fitting';
  const [made, make] = useState(false);
  if (open && !made) make(true);
  return <Sheet name="fitting" title="Book a fitting">{made && <Booking />}</Sheet>;
}

function Booking() {
  const wearing = look.use();
  const body = measurements.use();
  const days = useMemo(() => openDays(new Date()), []);
  const [booked, setBooked] = useState<{ message: Message; day: string; time: string } | null>(null);
  const things = pieces(wearing).map(product => ({ product, colour: colourPicked(wearing, product).id, size: sizeFor(product, wearing.picks[product.slug]?.size, body) }));

  if (booked) return (
    <Written message={booked.message}>
      <button type="button" className="button quiet" onClick={() => {
        const file = new Blob([calendarFile({ day: booked.day, time: booked.time, text: booked.message.text, now: new Date() })], { type: 'text/calendar' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = 'fitting.ics';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      }}>Add it to your calendar</button>
      <button type="button" className="button quiet" onClick={() => setBooked(null)}>Change it</button>
    </Written>
  );

  return (
    <form className={css.form} onSubmit={e => {
      e.preventDefault();
      const said = new FormData(e.currentTarget);
      const answer = (name: string) => String(said.get(name) ?? '').trim();
      const day = answer('day'), time = answer('time');
      const when = `${dayName(new Date(`${day}T12:00:00`))} at ${time}`;
      const message: Message = {
        way: wayOf(e) as Way, subject: `Fitting, ${when}`,
        text: fittingText({ when, name: answer('name'), phone: answer('phone'), note: answer('note'), pieces: said.get('ready') ? things : [] }),
      };
      send(message);
      setBooked({ message, day, time });
    }}>
      <p>Come and try things on properly. It takes about {store.fittings.minutes} minutes{store.address && <>, at {store.address}</>}. We’ll reply to confirm.</p>
      <div className={css.pair}>
        <label className="field"><span>Day</span>
          <select name="day" required>{days.map(day => <option key={dayKey(day)} value={dayKey(day)}>{dayName(day, true)}</option>)}</select>
        </label>
        <label className="field"><span>Time</span>
          <select name="time" required>{openTimes.map(time => <option key={time}>{time}</option>)}</select>
        </label>
      </div>
      <label className="field"><span>Your name</span><input name="name" autoComplete="name" required maxLength={80} /></label>
      <label className="field"><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" required maxLength={30} pattern="[0-9+\(\)\-\s]{6,}" title="Numbers, spaces and + only" /></label>
      <label className="field"><span>Anything we should know? (optional)</span><textarea name="note" maxLength={400} /></label>
      <label className={css.ready}>
        <input type="checkbox" name="ready" defaultChecked />
        <span>Have what he’s wearing ready for me</span>
        <span className={css.things} aria-hidden="true">
          {things.map(({ product, colour, size }) => (
            <span key={product.slug} className={css.thing}>
              <img src={picture(product, colour)} alt="" />
              {size !== oneSize && <small>{size}</small>}
            </span>
          ))}
        </span>
      </label>
      <div className={css.buttons}><SendButtons /></div>
    </form>
  );
}
