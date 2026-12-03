# Prostore

[![CI](https://github.com/LeonardoKraisch/prostore/actions/workflows/ci.yml/badge.svg)](https://github.com/LeonardoKraisch/prostore/actions/workflows/ci.yml)

A demo shirt shop built with Next.js 15, TypeScript, PostgreSQL (Neon) and Prisma.

**Live demo:** https://prostore-bice-nu.vercel.app

> This is a portfolio project. Orders are not shipped and payments run in
> test mode. Brands and products are fictional.

## Features

- Credentials sign-in with NextAuth (Auth.js v5)
- Product catalog with search, filters, sorting and pagination
- Cart, checkout and order history
- Payments with Stripe, PayPal or cash on delivery (test mode)
- Admin area: products, orders, users and sales overview
- Image uploads with UploadThing, receipt e-mails with Resend
- Light and dark themes

## Beyond the course

This project started from Brad Traversy's course. I then reviewed it the way I would review a codebase before shipping it, and fixed what I found:

| Area | What the course code did | What it does now |
|---|---|---|
| Admin authorization | Trusted the role stored in the JWT | `requireAdmin()` re-reads the role from the database on every admin action. A demoted or deleted admin loses access immediately. *(tested)* |
| Login redirect | Followed any `callbackUrl` | Only internal paths are accepted. `//evil.com`, `https://…` and `javascript:` go to `/`. *(tested)* |
| Payments | Marking an order as paid was reachable as a server action | `markOrderAsPaid` is server-only and runs only after the payment provider confirms. Stripe payment intents are idempotent. |
| Prices | Some paths trusted values sent by the client | Cart and order prices are always read from the database. |
| User data | Password hashes could reach the client | Hashes are never serialized to the client. |
| Abuse | No limits | A rate limit on sign-in and sign-up in the app, plus a Vercel firewall rule that returns 429 after 10 requests. |
| Platform | Older Next.js, no security headers | Next.js 15.5.29, CSP and security headers, secure cookies. |

Other changes:

- **Production setup:** robots.txt, sitemap and Open Graph metadata; BRL currency *(tested)*; a demo-store banner; environment variables reviewed and marked sensitive on Vercel.
- **Licensing:** third-party product photos and real brand names were replaced with fictional brands and Unsplash photos. The original MIT authorship is credited.
- **Design:** a new visual identity ("woven label" price tags, Bricolage Grotesque display type, a new logo), redesigned storefront pages and light/dark themes that follow the system setting.
- **Quality:** CI runs lint, type checks and unit tests on every push.

## Tests

```bash
npm test                  # unit tests: auth guard, redirect safety, currency (no network)
npm run test:integration  # PayPal sandbox: needs PAYPAL_* credentials in .env
npm run typecheck
npm run lint
```

## Getting started

```bash
npm install
cp .example-env .env   # fill in your own values
npx prisma migrate deploy
npm run dev
```

Open http://localhost:3000.

> `npx tsx ./db/seed` resets the database and creates sample users with
> known passwords. Use it only on a local or throwaway database.

## Credits

- Original course and base code: [Next.js Ecommerce](https://www.traversymedia.com/nextjs-ecommerce)
  by Brad Traversy / Traversy Media, MIT License
- Product photos: [Unsplash](https://unsplash.com), used under the
  [Unsplash License](https://unsplash.com/license)
- Fonts: [Inter](https://rsms.me/inter/) and
  [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque),
  SIL Open Font License
- UI components: [shadcn/ui](https://ui.shadcn.com), icons by [Lucide](https://lucide.dev)

## License

MIT. See [LICENSE](./LICENSE).
