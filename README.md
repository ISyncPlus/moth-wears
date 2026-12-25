# DON, a try-on store

Next.js, React and TypeScript. To "don" something is to put it on. The shop is made up: change the name, clothes and prices to whatever you like.

## Run it

You need Node 22 or newer.

    npm install
    npm run dev

Then open http://127.0.0.1:3000. If another project is already using that address, run `npx next dev --port 3001` and open http://localhost:3001 instead.

Drag the cards, flick them, scroll, use the arrow keys or the arrow buttons, or click a card. When one comes to rest in the middle, he puts it on.

## Before you launch

1. **The man.** He is AI-generated, not a real person. His face started in a model called Qwen-Image-2.1, and its licence doesn't allow commercial use without a separate agreement. He's fine for a demo or your portfolio. Before you sell anything with this page, swap him (steps below).
2. **The room and the clothes.** These pictures came from the links in the design brief. Make sure you're allowed to use them, or replace them.
3. **The icons on the left.** Bag, Book a fitting and Your account don't go anywhere yet. In `lib/store.ts`, search for `PLACEHOLDER` and put a link between the quotes, like `href: '/bag'`.

These follow the brief, so they aren't bugs:

- The tabs at the top spin the rack once round and stop on the same garment. There are only five tops so far.
- The colour dots change the colour's name, not the clothes in the picture.
- There is no "Add to bag" button.

## Change the shop

It's all in `lib/store.ts`:

- **Name**: used in the browser tab and as the huge word on the wall. Three letters look best, because the middle one sits right behind his head. A longer name shrinks to fit. The little icon in the browser tab is separate: `app/icon.svg`.
- **Clothes**: name, price and colours. Prices are plain numbers, so $45 is `45`. Keep it at five, one for each figure in the pictures.
- **Sizes and tabs**: plain lists of words.

## Swap the man

He is one picture, `public/look/model.webp`: the same man five times side by side.

1. Open a picture generator that can edit a photo and that lets you use the results commercially. Give it `public/look/model.webp`.
2. Ask for something like: *Replace the man with a different man (describe him). Use the same man in all five. Keep the pose, size, position, clothes, lighting and transparent background exactly the same.*
3. Check that the new picture has:
   - five equal columns, with him in the middle of each one
   - the same order: T-shirt, sweater, linen shirt, hoodie, ringer tee
   - his head near the top, and his thighs cut off by the bottom edge
   - no background
4. Save it as `public/look/model-2.webp`. Use a new name every time, because browsers keep the old picture for a week.
5. In `lib/store.ts`, change the `model` line to `'/look/model-2.webp'`.

The picture is 3000 by 1360 pixels, so each column is 600 by 1360. If yours has a different shape, change `aspect-ratio` in `components/model/Model.module.css` to match one column, or he'll look stretched.

## Put it online

It's a normal Next.js site. On Vercel: **Add New**, **Project**, pick the GitHub repo, **Deploy**. There are no settings or secret keys to fill in.

To try it on your phone first, run `npm run build`, then `npx next start`, and open `http://YOUR-COMPUTER'S-IP:3000` on the same Wi-Fi. Use a real phone to judge the look: in Chrome's built-in phone preview, part of the glass on the cards can look clear instead of blurred. That's the preview's fault, not the site's.

## Where things are

    app/            the page, fonts, icon and shared styles
    components/     one folder for each part of the page, styles next to the code
      rack/         the garment cards
      model/        the man, and the light that sweeps down him
      buy/          the card at the bottom
      nav/          the tabs, the icons on the left, the arrows
      cursor/       the glass ring that follows the mouse
    lib/
      store.ts      all the shop's details
      arc.ts        where each card goes on the curve
      rack.ts       dragging, flicking, scrolling and keys
      motion.ts     shared animation timing
    public/look/    the three pictures
    tests/          run with npm test

## Checks

    npm run check   finds type mistakes
    npm test        runs the tests
    npm run build   makes the version you put online

The font is Inter, free to use under the licence in `app/fonts/INTER-LICENSE.txt`.
