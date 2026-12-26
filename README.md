# Man of the House

A menswear shop you can walk around in. Every tab is a room in his house, and whatever you pick up, he tries on. MOTH for short.

Built with Next.js, React and TypeScript.

## Run it

You need [Node](https://nodejs.org) 22 or newer. In this folder:

    npm install
    npm run dev

Open http://127.0.0.1:3000. If something else is already using that address, run `npx next dev --port 3001` and open http://localhost:3001 instead.

## Before you open the shop

The site works as it is, but these need you. Search the project for `PLACEHOLDER` to find every one.

### 1. Your WhatsApp number

This is how orders and fittings reach you. The customer fills in a form, WhatsApp opens with the message already written, and they press send.

1. Open `lib/store.ts`.
2. Find `whatsapp: ''`.
3. Put your number between the quotes. Country code first, digits only: no plus sign, no spaces, and drop the 0 at the start. So 0801 234 5678 in Nigeria is `'2348012345678'`.

Until you do, checkout shows the customer the message and says it hasn't been sent.

### 2. Your email, Instagram and address

They're in the same file, right under the WhatsApp number. Anything you leave empty stays off the site.

### 3. Take card payments (optional)

Card payments go through [Paystack](https://paystack.com). The button turns on by itself once the site has your key.

1. Make a Paystack account and sign in.
2. Find your keys in the dashboard. They're under **Developers**, then **API configuration**. In the older dashboard it's **Settings**, then **API Keys & Webhooks**.
3. Copy the **test secret key**. It starts with `sk_test_`.
4. In this folder, copy `.env.example` and name the copy `.env.local`.
5. Paste the key after `PAYSTACK_SECRET_KEY=`.
6. Stop the site and start it again. Checkout now has a **Pay by card** button.
7. Try it with Paystack's test card: `4084 0840 8408 4081`, CVV `408`, any expiry date in the future. No money moves.
8. When Paystack has approved your business, swap in the **live secret key**, which starts with `sk_live_`.

Never put the secret key in any other file, and never send it to anyone.

Every paid order shows up in your Paystack dashboard with what was bought, the sizes, and where to send it. That's your order list: this site has no database of its own.

Prices are in US dollars. Paystack only takes dollars if your account is set up for them, so if you're in Nigeria you'll probably want naira (next step).

### 4. Your currency and prices

1. In `lib/store.ts`, change `currency` and `locale`. For naira that's `'NGN'` and `'en-NG'`.
2. In the same file, change the delivery prices and `freeDeliveryFrom`.
3. In `lib/products.ts`, change every `price`. The number isn't converted for you: `45` becomes ₦45.

### 5. The things I made up

Read these and make them true before you sell anything:

- **The 25 products**: names, prices, fabrics, fit and care notes, in `lib/products.ts`.
- **The size chart**, in `lib/fit.ts`. Use the one from whoever makes your clothes.
- **Delivery times, the 14 days for returns, and the hours for fittings**, in `lib/store.ts`.
- **The words** on the delivery, privacy and about pages, in `app/`. They're plain and fair, but nobody with a law degree has read them.

### 6. The pictures

He isn't a real person. He, the rooms and all the clothes were made with Google's Gemini. Google's terms let you use what you make with it commercially, and each picture carries an invisible mark that says it's AI. The About page tells visitors he isn't real. Some countries now expect shops to say so, so I'd leave it in.

What a customer gets has to match the picture. Before you sell a real product, use pictures of that product.

## Change the shop

**Sold out.** In `lib/products.ts`, add the sizes to the product, like `soldOut: ['S', 'XL']`.

**Take a product off.** Delete it from `lib/products.ts`. If anyone still has it in their bag, it quietly disappears.

**Change what he wears first.** `firstLook`, in `lib/store.ts`.

**The name.** `name`, `short` and `line`, in `lib/store.ts`. The logo and the big letters on the wall are drawings, in `lib/brand.ts`.

### Add a product

You need two pictures for each color, both with a see-through background:

- **On its own**, for the cards and the bag. Any shape, about 600 pixels wide. Save it as `public/look/shelf/NAME-COLOR.webp`.
- **On him**, without him: just the garment, exactly where it sits on his body. Save it as `public/look/wear/NAME-COLOR.webp`.

NAME is the product's `slug`, and COLOR is the color's name in small letters with hyphens. So the Attic Puffer in Marmalade is `attic-puffer-marmalade.webp`.

To make the second one:

1. Give `photos/him.jpg` to Gemini, or another picture tool that can edit photos. Ask it to dress him in your garment and keep everything else the same: the man, the pose, his size, the light and the background. For trousers and shoes, start from `photos/him-green.jpg`. The green makes the other clothes easy to cut away.
2. In a photo editor (Photopea is free), cut out the garment and delete everything else, him included.
3. Crop it to 1080 by 2598 pixels, starting 216 pixels from the left and 90 from the top. Every picture of him lines up on that crop.
4. Save it as WebP with a see-through background.

Then copy a similar product in `lib/products.ts`, change the details, and he'll wear it. Leave out `tucks` unless you make the tucked-in picture too (see below).

### Its other sizes

Nothing is stretched. Every size is its own photo of him, so the XL hangs like an XL and the S pulls like an S. The picture you just made is the medium, and he wears it in every size until you add the others:

    attic-puffer-marmalade.webp       M
    attic-puffer-marmalade-s.webp     S
    attic-puffer-marmalade-l.webp     L
    attic-puffer-marmalade-xl.webp    XL

To make all three at once:

1. Put three copies of the medium photo next to each other in one wide picture, 2688 by 1512 pixels, with a thin white line between them.
2. Give it to Gemini with the words below. Change the parts in capitals.
3. Cut the result into three and enlarge each part until he's exactly as big as in the medium photo, and in the same place. His face and hands should line up.
4. Cut out the garment and crop it, like before.

The words:

> This picture shows the same photo of a man three times, side by side. It is for a clothes shop that shows how each size really fits the same man. He wears a medium, and all three panels show the medium now. Change only the GARMENT in each panel, so it becomes the same design in a very different size. LEFT: two sizes too small for him. MIDDLE: two sizes too big. RIGHT: four sizes too big, as if he borrowed it from a much larger man. SAY WHERE THE SLEEVES AND HEM SHOULD END IN EACH ONE. These are smaller and bigger garments on the same body, not the same garment stretched, so the folds, the seams and the tension in the fabric must change too. Keep everything else exactly the same: the man, his hands, his pose, the light, the background and the framing. No text. Photorealistic and sharp.

Then tell the site about them. Add the product to `lib/figure.json`, with a comma after the one before it:

    "NAME": {
      "sizes": {
        "S": {"box": [0, 0, 1080, 2598]},
        "M": {"box": [0, 0, 1080, 2598]},
        "L": {"box": [0, 0, 1080, 2598]},
        "XL": {"box": [0, 0, 1080, 2598]}
      }
    }

`npm test` tells you if a picture is missing.

### Clothes that overlap him

T-shirts, shirts worn out, trousers, hats, sunglasses and bags are done at this point. The rest needs a few numbers in `lib/figure.json`. The easiest way is to copy the closest product there, change its name, and set every `box` to `[0, 0, 1080, 2598]`. Heights are in pixels from the top of the picture.

- **Long sleeves** need another picture, `NAME-COLOR-cuffs.webp`, of only the ends of the sleeves. It goes over his wrists. Set `cuffs` to `[0, 0, 1080, 2598]`, and `front` to the height just above the cuffs: from there down, his hands are in front. The other sizes are `NAME-COLOR-s-cuffs.webp`, and so on.
- **Jackets** are the same, and keep `gap`: the two edges of the opening down the front, from collar to hem. The top underneath shows between them. Delete `back`, unless it's a long coat and you also make a picture of its lining.
- **Tops that tuck in** need `NAME-COLOR-tucked.webp`, the same garment cut off at the waistband, with `tucked` set to `[0, 0, 1080, 2598]`.
- **Long trousers** look best with `legs`, the height just above the hem. His own legs are hidden down to there.
- **Shoes** need `ankle`, the height where the shoe takes over from his bare foot. Delete `floor`, unless you also make a picture of the shadow.

This takes a steady hand. It's a good job to pass to a designer, or to an AI assistant along with this page.

## Put it online

1. Put the project on GitHub.
2. On [Vercel](https://vercel.com), choose **Add New**, **Project**, pick the repository, and press **Deploy**.
3. In the project's **Settings**, **Environment Variables**, add `NEXT_PUBLIC_SITE_URL` with your address, like `https://www.yourshop.com`. Add `PAYSTACK_SECRET_KEY` too if you take cards.
4. Deploy again, so it picks them up.

Then send yourself a link to a product on WhatsApp. It should show him wearing it.

## What it remembers

The bag, his clothes, saved looks and measurements stay in the visitor's own browser. There are no accounts, cookies or trackers. Orders and fittings go straight to your WhatsApp, email or Paystack.

## Where things are

    app/            the pages: one folder each, plus the payment address in api/
    components/
      tryon/        the fitting room: the man, the cards, the light, the buy card, the moth
      house/        the rooms, the bar at the top, the icons, the logo
      sheets/       the panels that slide in: bag, fitting, fit, details, menu
      pages/        checkout, the wardrobe and the glass panes you read
    lib/
      store.ts      your shop's details
      products.ts   everything on sale
      figure.ts     how his clothes are layered (figure.json says where each picture goes, size by size)
      camera.ts     where he stands in each tab
      rack.ts       dragging, flicking, scrolling and arrow keys
      state.ts      what the visitor's browser remembers
      paystack.ts   card payments
    public/look/    every picture he and the rooms are made of (his clothes are in wear/)
    photos/         the two photos new clothes start from
    tests/

`npm run dev` adds a file called `AGENTS.md`. It's a note for AI coding tools and safe to delete.

## Checks

    npm test          runs the tests, and tells you if a product is missing a picture
    npm run check     finds typing mistakes in the code
    npm run build     makes the version you put online

The typeface is Mona Sans, free to use under the licence in `app/fonts/MONA-SANS-LICENSE.txt`.
