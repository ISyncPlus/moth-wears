import type { Metadata } from 'next';
import { OpenSheet } from '@/components/pages/OpenSheet';
import { Page } from '@/components/pages/Page';
import { chart, inches, type Measure } from '@/lib/fit';
import css from './sizes.module.css';

export const metadata: Metadata = { title: 'Size guide', description: 'What each size measures, in centimeters and inches, and how to measure yourself.', alternates: { canonical: '/sizes' } };

const tables: { measure: Measure; title: string; head: string; how: string }[] = [
  { measure: 'chest', title: 'Tops and outerwear', head: 'Chest', how: 'Measure around the widest part of your chest, with the tape under your arms and level at the back.' },
  { measure: 'waist', title: 'Bottoms', head: 'Waist', how: 'Measure where your trousers usually sit. Keep one finger under the tape.' },
  { measure: 'foot', title: 'Shoes', head: 'Foot length', how: 'Stand on a sheet of paper, mark your heel and your longest toe, and measure between the marks. Do both feet and use the longer one.' },
];

export default function Sizes() {
  return (
    <Page title="Size guide" lead="He’s a medium. You might not be. Give us three measurements and we’ll mark your size on everything in the house.">
      <OpenSheet name="fit">Find my size</OpenSheet>
      {tables.map(({ measure, title, head, how }) => (
        <section key={measure}>
          <h2>{title}</h2>
          <p>{how}</p>
          <table className={css.table}>
            <thead><tr><th scope="col">{measure === 'foot' ? 'EU size' : 'Size'}</th><th scope="col">{head}, cm</th><th scope="col">{head}, inches</th></tr></thead>
            <tbody>
              {chart[measure].map(([size, from, to]) => (
                <tr key={size}><th scope="row">{size}</th><td>{from} to {to}</td><td>{inches(from, measure)} to {inches(to, measure)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <h2>Between two sizes?</h2>
      <p>Take the bigger one for the sweatshirt, the hoodie and the coats, and the smaller one for jeans, which give a little. Hats and bags come in one size.</p>
      <p>Or try both on him in the fitting room. He’s a medium, so you’ll see an S pull and an XL hang loose.</p>
    </Page>
  );
}
