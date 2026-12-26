'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { advise, inches, limits, type Measure, type Measurements } from '@/lib/fit';
import { outfitOf, pieces } from '@/lib/look';
import { inFittingRoom } from '@/lib/places';
import { products } from '@/lib/products';
import { wearAgain } from '@/lib/saved';
import { look, measurements, news, savedLooks, sheet } from '@/lib/state';
import { Doll } from '../tryon/Figure';
import { closeSheet, Sheet } from './Sheet';
import css from './FitSheet.module.css';

const questions: { measure: Measure; name: string; how: string }[] = [
  { measure: 'chest', name: 'Chest', how: 'Around the widest part, tape under your arms.' },
  { measure: 'waist', name: 'Waist', how: 'Where your trousers sit, not where you wish they did.' },
  { measure: 'foot', name: 'Foot', how: 'Heel to longest toe, standing up.' },
];
const examples: Record<Measure, string> = { chest: 'breakfast-tee', waist: 'workbench-jean', foot: 'driveway-trainer' };

export function FitSheet() {
  const open = sheet.use() === 'fit';
  const [made, make] = useState(false);
  if (open && !made) make(true);
  return <Sheet name="fit" title="Your fit">{made && <><Measuring /><Looks /></>}</Sheet>;
}

function Measuring() {
  const body = measurements.use();
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [wrong, setWrong] = useState<Partial<Record<Measure, string>>>({});
  const known = questions.some(({ measure }) => body[measure]);
  const toUnit = (cm: number, measure: Measure) => (unit === 'cm' ? Math.round(cm * 10) / 10 : inches(cm, measure));

  return (
    <form key={`${unit} ${JSON.stringify(body)}`} className={css.form} noValidate onSubmit={e => {
      e.preventDefault();
      const said = new FormData(e.currentTarget);
      const next: Measurements = {};
      const problems: typeof wrong = {};
      for (const { measure } of questions) {
        const typed = String(said.get(measure) ?? '').trim().replace(',', '.');
        if (!typed) continue;
        // an untouched box keeps the exact number, rather than one rounded there and back
        const same = body[measure] !== undefined && Number(typed) === toUnit(body[measure], measure);
        const cm = same ? body[measure]! : Number(typed) * (unit === 'cm' ? 1 : 2.54);
        const [least, most] = limits[measure];
        if (cm >= least && cm <= most) next[measure] = cm;
        else problems[measure] = `That should be between ${Math.ceil(toUnit(least, measure))} and ${Math.floor(toUnit(most, measure))} ${unit === 'cm' ? 'cm' : 'inches'}.`;
      }
      setWrong(problems);
      if (Object.keys(problems).length) return;
      measurements.set(next);
      news.set(Object.keys(next).length ? 'Saved. Your size is marked on everything.' : 'Your measurements are gone.');
    }}>
      <p>Three measurements, and we’ll mark your size on everything. They stay on this device.</p>
      <fieldset className={css.units}>
        <legend className="sr-only">Units</legend>
        {(['cm', 'in'] as const).map(value => (
          <label key={value}><input type="radio" name="unit" value={value} checked={unit === value} onChange={() => { setUnit(value); setWrong({}); }} /><span>{value === 'cm' ? 'Centimeters' : 'Inches'}</span></label>
        ))}
      </fieldset>
      {questions.map(({ measure, name, how }) => {
        const advice = advise(products.find(({ slug }) => slug === examples[measure])!, body);
        return (
          <div key={measure} className={`field ${css.question}`}>
            <label htmlFor={`fit-${measure}`}>{name}</label>
            <div className={css.answer}>
              <input id={`fit-${measure}`} name={measure} inputMode="decimal" autoComplete="off" defaultValue={body[measure] ? toUnit(body[measure], measure) : ''} aria-describedby={`fit-${measure}-how`} aria-invalid={wrong[measure] ? true : undefined} />
              {advice && <strong className={css.size}>{advice.size}</strong>}
            </div>
            <small id={`fit-${measure}-how`}>
              {wrong[measure] ? <span className="wrong">{wrong[measure]}</span> : advice?.edge ? `${advice.size} is our ${advice.edge === 'large' ? 'biggest, and it may be snug' : 'smallest, and it may be loose'}. Come in for a fitting.` : how}
            </small>
          </div>
        );
      })}
      <div className={css.buttons}>
        <button type="submit" className="button">Save my measurements</button>
        {known && <button type="button" className="button quiet" onClick={() => { measurements.set({}); setWrong({}); }}>Forget them</button>}
      </div>
    </form>
  );
}

function Looks() {
  const saved = savedLooks.use();
  const body = measurements.use();
  const router = useRouter();
  const path = usePathname();
  return (
    <section className={css.looks}>
      <h3>Looks you saved</h3>
      {saved.length ? (
        <ul>
          {saved.map((one, i) => (
            <li key={JSON.stringify(one)}>
              <button type="button" className={css.wear} aria-label={`Wear look ${i + 1}: ${pieces(one).map(({ name }) => name).join(', ')}`} onClick={() => {
                look.set(now => wearAgain(now, one));
                closeSheet();
                if (inFittingRoom(path)) history.pushState(null, '', '/look');
                else router.push('/look');
              }}><Doll outfit={outfitOf(one, 'look', body)} /></button>
              <button type="button" className="link" aria-label={`Remove look ${i + 1}`} onClick={() => { savedLooks.set(looks => looks.filter(look => look !== one)); news.set('That look is gone.'); }}>Remove</button>
            </li>
          ))}
        </ul>
      ) : <p>None yet. Dress him, press “Whole look”, then save it. It’ll be here when you come back.</p>}
    </section>
  );
}
