# Yolky

App to use the food in your fridge before it goes off and share what you will not eat with neighbors, plus the design system it is built on. All data is sample data.

The buttons page follows the Yolky Figma file.


## Stack

Next.js, TypeScript, Tailwind CSS v4.

## Use in another project

```bash
npm install github:<owner>/Yolkie
```

```tsx
import { Button } from "yolky";
import "yolky/styles.css";
```

In Next.js, transpile the package because it ships TypeScript source:

```ts
const nextConfig = {
  transpilePackages: ["yolky"],
};
```

Load **Lato** in the host app. The token `--font-family-brand` is `var(--font-lato), "Lato", sans-serif`. If you use `next/font`, put the variable on `<html>` as `--font-lato`.

## What’s in the repo

| Path | Role |
|------|------|
| `styles/tokens.css` | Every Figma variable as a CSS custom property. `:root` is light, `.dark` is dark. |
| `styles/index.css` | Consumer entry (`yolky/styles.css`): tokens + Button CSS. |
| `app/globals.css` | Gallery stylesheet: Tailwind + tokens. |
| `components/ui/` | One file per published Figma component. Props keep Figma names (`variant`, `size`, `state`). |
| `index.ts` | Package barrel for `import { Button } from "yolky"`. |
| `app/gallery/page.tsx` | All components and forced states for side-by-side comparison with Figma. |
| `agents.md` | Rule for new pages: only `components/ui` + token variables. |

No component file may use a raw color, radius, or spacing value.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the splash and onboarding. The app starts at `/fridge` and the design system is at `/gallery`.

```bash
npm run build
npm start
```

## Environment

See `.env.example`. `NEXT_PUBLIC_APP_NAME` is the only public key; it labels the gallery.
