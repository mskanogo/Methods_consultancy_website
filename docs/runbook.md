# Runbook

How to run, change and fix the Methods Consultancy website. Written 30 November 2026.

## 1. Accounts

| Service | Used for | Current owner | Target owner |
|---|---|---|---|
| GitHub | Source code | Stacey Kanogo (personal account) | Methods Consultancy |
| Vercel | Hosting and deploys (free Hobby plan) | Stacey Kanogo | Methods Consultancy |
| Anthropic Console | The assistant's API key and spend limit | Methods Consultancy | Methods Consultancy |
| Domain and DNS | The public address | Not set up | Methods Consultancy |
| Calendar tool | Booking discovery calls | Not set up | Methods Consultancy |
| Email provider | Contact form delivery | Not set up | Methods Consultancy |
| Trello | Project tracking | Stacey Kanogo | Methods Consultancy |

The transfer steps are in `docs/handover.md`. Share passwords and keys only through a
password manager, never by email or chat.

## 2. Deploy and roll back

- Pushing or merging to `main` deploys to production automatically. Every other branch
  and pull request gets a preview link.
- Before merging: run `npm run build` and `npm run test:e2e`.
- If a production build fails, the previous version stays live. Open the failed deployment
  in Vercel and read the last lines of the build log.
- To undo a bad release: in Vercel, open Deployments, find the last good one and choose
  Instant Rollback (or Promote to Production).

## 3. The assistant

Flow: the chat on `/assistant` sends the conversation to `app/api/assistant/route.ts`. That
route adds the system prompt (`app/lib/assistantPrompt.ts`) and the approved question and
answer list (`app/data/faq.ts`), and calls the Claude API. The key never reaches the browser.

Limits built into the route (check the constants at the top of the file if they have
been changed):

- A visitor message is limited to 500 characters.
- A conversation is limited to 30 visitor messages.
- A reply is limited to 400 tokens and ends on a full sentence.
- A request times out after 20 seconds.
- The route ignores any system prompt, model or limit sent by the browser.
- Messages are not logged or stored by the site.

### Change the model

1. Check the current model names at docs.claude.com.
2. In Vercel, set `ANTHROPIC_MODEL` to the new name and redeploy.
3. Run the evaluation set (below). If any guardrail case fails, set the old value back.

### Change what the assistant says or knows

1. Edit `app/data/faq.ts` (knowledge) or `app/lib/assistantPrompt.ts` (rules and tone).
2. Raise `PROMPT_VERSION` in `assistantPrompt.ts`.
3. Run every case in `docs/assistant-evaluation.md` on a preview deployment and record the
   results. The launch rule is 100 percent on the guardrail cases (sections B, C and D).
4. Get Methods Consultancy's written approval. The brief says Methods must approve any
   change to the prompt before it ships.
5. Merge to `main`.

Only put public, approved content in `faq.ts`. Everything in it is sent to the model.

### Cost control

- Keep a monthly spend limit set in the Anthropic Console, and check the usage page.
- Recommended: a Vercel Firewall rate-limit rule on the path `/api/assistant`, with a low
  per-IP limit (for example 10 requests per minute). The Hobby plan allows one such rule.
  Confirm in the handover checklist whether it has been added.

### If the assistant says it is unavailable

Visitors see a fixed message pointing to the team, and the rest of the site is unaffected.
To find the cause, open Vercel, then Logs, filter for `/api/assistant`, and look at the line
the route printed:

| Log line | Likely cause | Fix |
|---|---|---|
| `ANTHROPIC_API_KEY is not set` | Variable missing for Production | Add it, then redeploy |
| `Anthropic API error 401` | Key wrong or revoked | Create a new key and update Vercel |
| `Anthropic API error 404` | Model name not valid | Set `ANTHROPIC_MODEL` to a current name |
| `Anthropic API error 400` | Often no credit on the account | Check billing in the Console |
| `Anthropic API error 429` | Rate limit reached | Wait, or review usage |

### Switch the assistant off

Remove `ANTHROPIC_API_KEY` from Vercel and redeploy. The assistant then shows its fallback
message everywhere, and nothing else changes.

### Rotate the key

Create a new key in the Console, update the Vercel variable, redeploy, then delete the old
key. If a key is ever committed to git, revoke it at once, because deleting the file does
not remove it from history.

## 4. The contact form

Today the form validates in the browser and again on the server, rejects bots with a hidden
`website` field, and shows a confirmation. It does not send email. While
`DELIVERY_CONNECTED` in `app/lib/contact.ts` is `false`, the confirmation says plainly that
nothing was sent.

To connect it:

1. Methods Consultancy chooses an email provider (the brief suggests Resend or Postmark)
   and authenticates the sending domain (SPF, DKIM and DMARC).
2. Fill in `MAILBOXES` and `DEFAULT_MAILBOX` in `app/lib/contact.ts`. The default inbox must
   be one a person monitors.
3. Add the send step where `app/api/contact/route.ts` says "Next step". Do not log the message,
   because it contains personal data.
4. Set `DELIVERY_CONNECTED` to `true`.
5. Finish the privacy notice at `/legal/privacy` before real visitors use the form.

## 5. Booking

Set `BOOKING_URL` in `app/lib/contact.ts` once Methods Consultancy has a Cal.com or
Calendly account. Then un-skip the booking test in `tests/e2e/contact.spec.ts`.

## 6. Dark and light mode

A `dark` class on the page switches the colour tokens in `app/globals.css`. A small script in
`app/layout.tsx` sets it before the page paints, so there is no flash. The visitor's choice is
stored in the browser under the key `theme`, and without a stored choice the system setting
is used.

## 7. Testing

- `npm run test:e2e` runs every automated test. The assistant tests use mocked replies, so
  they cost nothing.
- `docs/assistant-evaluation.md` lists 33 manual cases for the real assistant. Run them
  with a live key and record each result.

## 8. Not set up yet

- Monitoring, uptime alerts and error tracking
- Analytics and a cookie consent centre
- Backups: there is no database or CMS, because content lives in the code and git is the backup
