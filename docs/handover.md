# Handover

Methods Consultancy website, internship build. Prepared 30 November 2026 by Stacey Kanogo
for Stanley Kibe Njonjo.

## 1. What was delivered

A working Phase 1 slice of the brief (MCL-WEB-BRF-001-2026 v1.0), live on Vercel:

- Home, About, Services hub, ten service pages from one template, Sectors, Experience,
  Contact, Assistant, and Privacy, Terms and Cookies pages
- Light and dark mode that follows the system setting, with a manual toggle
- The AI assistant, answering only from an approved question and answer list, with a
  consent notice, input and conversation limits, and a fallback when it is unavailable
- A contact form with server-side validation and bot trap
- An automated test suite of 116 tests (115 pass, 1 skipped), including accessibility scans

## 2. Waiting on Methods Consultancy

| Item | Needed for |
|---|---|
| Fact-check and written approval of `faq.ts` and the assistant's rules | The brief requires Methods to approve them. The assistant is live now |
| "How we work" text for each of the ten services | Service pages (currently a labelled placeholder) |
| Biography and photo for the leadership section, and wording for the values and engagement models | About page (labelled working copy) |
| Approval of the Home page intro and sector summaries | Home and Sectors (labelled working copy) |
| Real figures, or confirmation that the three facts from the brief stay | The figures on Home |
| Calendar account and tool | Booking |
| Mailbox for each topic, a default inbox, an email provider, and domain access | Contact form delivery |
| Legal text for privacy, terms and cookies, and who reviews it | The legal pages (placeholders) |
| Three to five anonymised case studies, and approval of the "what changed" outcome | Experience page |
| Decision on the headline font (serif, or the sans the brief suggests) | Typography |
| Publishable contact details, company registration details, social handles | Footer and legal pages |

## 3. Not built, compared with the brief

| Brief item | Status |
|---|---|
| Headless CMS with roles and a publish workflow (9.5) | Not built. Content is in `app/data/*.ts` and page files, so edits need a developer |
| Cookie consent centre and analytics (9.4) | Not built. The site sets no analytics or marketing cookies |
| Security headers, CSP and HSTS beyond the hosting defaults (9.8) | Not configured in code |
| Transactional email, SPF, DKIM and DMARC (9.9) | Not built. Waiting on provider and domain |
| CRM records for leads (11) | Not built |
| Assistant lead capture, and AI triage of enquiries (8.1, 8.4) | Not built. The assistant asks for no personal data. Routing is a config table |
| Streaming assistant replies (8.6) | Not built. Replies appear all at once |
| Monthly budget alarm with automatic fallback (8.6) | Not built. Use the Console spend limit and a Vercel rate-limit rule |
| Transcript storage, retention and deletion (8.7) | Not applicable yet, because the site does not store conversations |
| Sitemap, robots, schema.org markup, social preview images, print stylesheet (9.3, 9.6) | Not part of this build. Per-page titles and descriptions are done |
| Internationalisation (9.7) and French | Not built. English only |
| Phase 2 and 3: Insights, maturity self-assessment, careers, newsletter, more languages | Out of scope for the internship plan |

## 4. Ownership transfer checklist

| Done | Item | Steps |
|---|---|---|
| [ ] | GitHub repository | Transfer it to a Methods Consultancy GitHub organisation (Settings, then Transfer ownership), or add Methods as an owner |
| [ ] | Vercel | Create a team owned by Methods, move or recreate the project, and reconnect GitHub. The free Hobby plan is for personal, non-commercial use, so choose a paid plan for launch |
| [ ] | Environment variables | Re-enter them in the Methods-owned Vercel project |
| [ ] | Rate-limit rule | Add the Vercel Firewall rule for `/api/assistant`, or record that it was added |
| [ ] | Anthropic account | Already Methods-owned. Confirm the spend limit and usage alerts |
| [ ] | Domain and DNS | Methods registers or confirms the domain, then points it at Vercel |
| [ ] | Calendar, email provider, analytics | Create under Methods ownership, with the developer added as a collaborator only |
| [ ] | Trello board | Give Stanley admin rights |
| [ ] | Credentials | Move to a Methods password manager. Never send them by email or chat |
| [ ] | Rotate keys | Replace every key and secret at handover, and delete the old ones |
| [ ] | Remove intern access | Remove Stacey from every account once the above is done |

## 5. Licence inventory

| Item | Licence | Notes |
|---|---|---|
| Manrope (font) | SIL Open Font License 1.1 | Loaded with `next/font` and served from our domain |
| Source Serif 4 (font) | SIL Open Font License 1.1 | Same |
| Logos and atom icons | Property of Methods Consultancy | Supplied as SVG and PNG. The icons are derived from the logo |
| Next.js, React, Tailwind CSS, ESLint | MIT | |
| TypeScript, Playwright | Apache-2.0 | Playwright is used for tests only |
| axe-core | MPL-2.0 | Used for accessibility tests only |
| Photography and stock imagery | None used | The hero graphic is the atom mark and CSS |

Licences above are from memory of the standard terms. To regenerate a verified list from the
installed packages, run `npx license-checker --summary`.

## 6. Acceptance evidence

**Automated tests:** 115 pass and 1 is skipped (the booking link test, which has nothing to
test until a calendar link exists). They cover page loads, links, navigation, the contact
form, the assistant (with mocked replies), dark mode, keyboard focus, text zoom, reduced
motion, and an automated WCAG 2.2 AA scan of every page in both themes. Details are in
`docs/sprint-7-test-results.md`.

**Performance (Lighthouse, mobile, via PageSpeed Insights, 30 November 2026).** The brief's
target is 90 or higher in each category.

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Home | 99 | 100 | 100 | 100 |
| Services | 100 | 98 | 100 | 100 |
| Service page (EA Establishment) | 100 | 100 | 100 | 100 |
| Contact | 100 | 100 | 100 | 100 |

Real-visitor data is not available yet for a new site, and INP can only be measured on real
visitors, so Total Blocking Time stood in for it in the lab.

**Not yet done:**
- A manual screen-reader check, because automated scans catch only part of the issues
- The 33 manual assistant cases in `docs/assistant-evaluation.md`, run against the live key
- Methods Consultancy's sign-off on the assistant's answers and rules

## 7. Decisions made

| Decision | Reason |
|---|---|
| Agile, small signed-off increments | The supervisor's stated preference |
| Next.js with static pages and serverless routes | Fast pages, and the site is light on server work |
| Content in data files, with no CMS yet | Fastest route to a working slice. A CMS is the main gap in section 3 |
| Assistant answers only from an approved list | Meets the brief's no-general-knowledge rule |
| Form says plainly when nothing was sent | So no visitor believes an unsent message went through |
| Figures block uses only facts from the brief | Nothing invented |
| Dark mode built early, in a Phase 2 slot | Requested after the Sprint 4 review |
| Legal pages are placeholders | Methods Consultancy supplies the legal text |
