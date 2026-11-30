# Methods Consultancy website

Corporate website for Methods Consultancy Limited (Nairobi, Kenya), built from the
Corporate Website Development Brief MCL-WEB-BRF-001-2026 v1.0.

- Built by: Stacey Kanogo (internship project)
- Supervisor and approver: Stanley Kibe Njonjo, Lead Consultant and Director
- Status as of 30 November 2026: Phase 1 slice. Read `docs/handover.md` for what is
  built, what is waiting on Methods Consultancy, and what is not built.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS v4, with brand colours and light and dark role tokens in `app/globals.css` |
| Fonts | Manrope (text) and Source Serif 4 (headlines), loaded with `next/font` so they are served from our own domain |
| Assistant | Anthropic Claude API, called only from a server route |
| Tests | Playwright, with axe for accessibility scans |
| Hosting | Vercel |

## Run it locally

You need Node.js 20 or newer (developed on Node 24).

```
npm install
npm run dev
```

Open http://localhost:3000.

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Production build. Run this before every push, because Vercel runs the same type check |
| `npm run lint` | Lint the code |
| `npm run test:e2e` | Run all Playwright tests (first time only: `npx playwright install chromium`) |

As of 30 November 2026, 115 tests pass and 1 is skipped. The skipped test is the
booking link, which needs a calendar account first.

## Environment variables

Never commit these. Locally they go in `.env.local`, which git ignores. In production they
go in Vercel under Settings, then Environment Variables.

| Name | Required | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | For the assistant | Methods Consultancy's key. Without it the assistant shows its fallback message |
| `ANTHROPIC_MODEL` | No | Overrides the default model name, so the model can change without a code edit |

Do not give a variable a `NEXT_PUBLIC_` prefix. That sends it to the browser.

## Project map

```
app/
  page.tsx, about/, services/, services/[slug]/, sectors/, experience/,
  contact/, assistant/, legal/privacy|terms|cookies/     one page.tsx per route
  api/assistant/route.ts     server proxy to the Claude API
  api/contact/route.ts       validates the contact form (does not send email yet)
  components/                shared UI (Header, Footer, Hero, ServiceCard, ContactForm,
                             AssistantChat, ThemeToggle and so on)
  data/                      site content as data: services, sectors, engagements,
                             figures, faq (the assistant's approved knowledge)
  lib/assistantPrompt.ts     the assistant's system prompt
  lib/contact.ts             contact form rules, topics, booking link, mailboxes
  globals.css                brand colours and light and dark tokens
public/                      logos and icons
tests/e2e/                   Playwright tests
docs/                        runbook, handover, assistant evaluation set, test results
```

## Where to change things

| To change | Edit |
|---|---|
| Service names, intros and deliverables | `app/data/services.ts` |
| Sectors, the featured engagement, the figures | `app/data/sectors.ts`, `engagements.ts`, `figures.ts` |
| What the assistant knows and says | `app/data/faq.ts` and `app/lib/assistantPrompt.ts`. Then follow the procedure in `docs/runbook.md` |
| Booking link, mailboxes, whether the form really sends | `app/lib/contact.ts` |
| Colours and dark mode | `app/globals.css` |
| Logos | `public/` |

Page copy that is not in a data file lives in the page's own `page.tsx`.

## Deploying

Vercel builds the `main` branch on every push, and builds a preview for every other
branch and pull request. To release: open a pull request, check the preview, merge it, and
watch the production build in Vercel.

## Brand

| Role | Value |
|---|---|
| Brand red | `#F50B14` |
| Interaction red (small text, links) | `#C00711` |
| Ink | `#1B1B1F` |
| Brand grey | `#ECECEC` |
| Mid grey | `#55565A` |

Brand red passes contrast only for large text and for buttons with white text. Use the
darker red for small red text.
