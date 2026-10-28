# Text sign-in: can we send the code free, as "Spectrum Web Co"?

Decision record, dated 2026-10-28. Written from the research report in `/tmp/swc-auth/recon-rc.md` (checked 2026-10-28) and a read-only look at the hosted Supabase and Vercel configuration. Nothing was bought, signed up for or switched on. No provider is wired. Variable names only appear here; no value or secret does.

How the built feature works is in [sms.md](./sms.md). This page is the owner's decision input.

## The question

The owner asked for a free way to text a sign-in code with Spectrum Web Co as the sender name, working on a phone, with the login still saved in Supabase.

## The short, honest answer

**There is no free way to send production SMS, with a custom sender name or without one.**

- Every SMS route goes through a carrier-connected provider that charges per text. The Twilio trial (100 texts, 30 days, up to 5 verified recipients, Twilio-supplied templates only) cannot send real sign-in codes to the public.
- The sender name costs effort, not money. It needs an ABN, a registered business or company name, the ABR authorised contact and a myID, and a confirmation in ACMA Assist (see the sender-name facts below).
- The only zero-per-message ways in are not SMS: Google, X, wallets (already built), and, as options only, Telegram login, passkeys (beta) and TOTP (a second step, not a login on its own).
- The cheapest honest SMS option found is Mobile Message, at roughly 1.6 to 4 cents a text with a prepaid balance as the spending cap (prices below, with their source and what is unknown).

The text sign-in code is built and finished but dark: the key shows "Soon" until the owner completes the steps below.

## What is wrong today (confirmed)

Live facts, Supabase Management API and Vercel, read-only, 2026-10-28:

| Setting | Value |
|---|---|
| `external_phone_enabled` | false |
| `hook_send_sms_enabled` | true (hook URL is `https://www.spectrumweb.co/api/auth/sms-hook`) |
| `sms_provider` | twilio |
| `sms_otp_length` | 6 |
| `sms_otp_exp` | 300 seconds |
| `rate_limit_sms_sent` | 30 per hour, project-wide, not per user |
| `sms_max_frequency` | 5 seconds (the Supabase rate-limit guide also lists a per-user limit of one code per 60 seconds; the panel waits the longer 60) |
| captcha | off |
| `rate_limit_email_sent` | 2 per hour (cripples email links for the whole shared project) |

Vercel production has no `TWILIO_*` variables and no `SEND_SMS_HOOK_SECRET` (names only checked).

Root cause of "text sign-in isn't configured": GoTrue refuses a phone code with `phone_provider_disabled` whenever the Phone provider toggle is off, whether or not a hook exists (GoTrue `internal/api/otp.go` on master, read 2026-10-28; hosted Supabase may lag master, which is an inference). With the toggle on and the hook on, GoTrue calls the hook and ignores `sms_provider`. Even with the toggle on, the hook cannot verify a signature or send today because the secret and the Twilio variables are missing. Fixing it is owner configuration, not code.

The Supabase project (`xpfoidcvbwmpbwodjvqb`, "ClippyOS") is shared with other apps, so project-wide switches (the Phone toggle, rate limits, captcha) affect them too.

## Sender-name facts (ACMA SMS Sender ID Register)

Second-hand: `acma.gov.au` timed out from the research host, so these come from provider pages and search snippets (Twilio, Mobile Message, AWS, MessageMedia, Textmagic, ClickSend, Sinch). Re-check with ACMA before relying on a detail.

- In force from 1 July 2026 for alphanumeric sender IDs on texts to Australian mobiles. Texts from a phone number are outside the scheme.
- An unregistered alphanumeric ID is shown as "Unverified", grouped in one thread with scams. It is labelled, not blocked, and there was no stated cut-off date to register.
- Format: 2 to 11 printable ASCII characters, not all digits, no leading or trailing space or underscore, not the word "unverified". Case-insensitive. Generic words such as "verify" or "alert" are restricted.
- **"Spectrum Web Co" is 15 characters and cannot be a sender ID. `SpectrumWeb` is exactly 11 and fits.** The text body still says "Spectrum Web Co sign-in code".
- The ID must match the company name, registered business name, trademark or domain. Mobile Message narrows the domain route to a registered `.au` domain; `spectrumweb.co` is a `.co` domain, so do not rely on it. AWS and MessageMedia say a trading name is not a registered business name.
- An ABN holder registers through a participating provider, not directly. The provider submits, ACMA emails the ABR authorised contact, and that person confirms in ACMA Assist with myID at Standard strength or higher. Registration is per provider: one provider's registration does not cover another.
- Fees: none from ACMA for now. Providers differ (Mobile Message free; Sinch A$19 one-off or A$0 if verified via ACMA directly; CompleteSMS and Kudosity A$25 setup plus A$1 a month). No registration fee was found on Twilio's pages (not confirmed).
- Lead time as quoted: Twilio about 2 weeks, an older Twilio page 5 business days, Sinch 2 to 3 business days, Textmagic up to about 14 business days, AWS about 2 weeks. Mobile Message gives no figure.
- The ABN or entity type is not stated anywhere in the repo, so the prerequisites are an owner question. Without an ABN, a registered business name and an ABR authorised contact, register nothing and use a numeric sender.

A numeric sender (a dedicated number) needs no registration, shows no "Unverified" label and can receive replies.

## Options matrix

Prices are list prices as quoted by each source on the research date, in the currency the source used, with no conversion. A dash means none found. Unknowns are left unknown.

| Option | Price per Australian text | Free tier or trial | Notes |
|---|---|---|---|
| Twilio Programmable Messaging (in the repo today) | US$0.0515 per segment; number US$8.25 a month ([Twilio AU pricing](https://www.twilio.com/en-us/sms/pricing/au)) | Trial as above, templates only ([trial doc](https://www.twilio.com/docs/usage/tutorials/how-to-use-your-free-trial-account)) | No hard spend cap. Pumping protection is a separate paid feature whose billing basis is unconfirmed. |
| Twilio Verify | US$0.05 per successful verification plus channel fee, about US$0.10 together ([Verify pricing](https://www.twilio.com/en-us/verify/pricing)) | Same trial | Supabase's built-in Verify provider cannot run together with the hook, and Verify cannot send meeting texts. Not recommended. |
| Mobile Message | 1.6 cents on the first purchase (at least 500 credits, within 30 days of signup), then 4 cents (500+), 3.5 (1,000+), 3 (10,000+); credits never expire ([pricing](https://mobilemessage.com.au/pricing)) | 50 free credits at signup; whether they work through the API is untested | Australian mobiles only. Prepaid, so the balance is the spending cap. Sender IDs registered free; one dedicated number free after the first credit purchase; supports an idempotency key. The code for it is not built here (it can be revived from commit `ff9a4a0`). |
| Telnyx | Australian rate not published; a third-party "from 0.072" is unlabelled | - | Alphanumeric ID by emailed form. Get a quote in the portal. |
| Vonage | about US$0.058, third-party only | - | Official rate is only in the dashboard. Official page not read. |
| Plivo | US$0.0451 to 0.0473 ([Plivo AU](https://www.plivo.com/sms/pricing/au/)) | - | A search result claims custom sender IDs need an enterprise plan from US$1,000 a month. Unverified. |
| Sinch / MessageMedia | plans from A$45 a month with 570 texts (about 7.9 cents); extras 5.9 to 7.9 cents | 14-day trial, 25 credits | Monthly commitment, not pay-as-you-go. |
| ClickSend | 7.2 cents at an A$20 top-up; 5.7 cents at A$10,000 | 14-day trial, credit not stated | Shared number free with no registration (the number varies); dedicated number A$19 a month. |
| AWS End User Messaging / SNS | about US$0.0492 (September 2026, third-party, unofficial) | - | Registration about 2 weeks; AWS official page not read. |
| Firebase / Identity Platform | US$0.02 for Australia (translated Google page) | first 10 a day unbilled | Not viable: a separate identity system, so the login would not be saved in Supabase. |
| WhatsApp authentication template | US$0.0113 per delivered message plus provider markup (Meta card from 2026-10-01) | - | Needs Meta business verification and template approval. Supabase's native WhatsApp channel only works with Twilio. |

## Recommendation (the owner decides)

- Use Mobile Message for sign-in codes with sender `SpectrumWeb`, and keep Twilio's number for meeting texts. They have separate senders on purpose: a meeting double opt-in needs YES and STOP replies, which an alphanumeric sender cannot receive. `AUTH_SMS_SENDER` is the sign-in sender; `TWILIO_FROM` stays the numeric meeting-text sender.
- Fallback if the registration prerequisites are not met or the wait is not wanted: a numeric sender, either Mobile Message's free dedicated number or the existing Twilio number (about US$0.0515 a text plus the number already needed). The existing Twilio number needs no code change beyond the environment variables, because the built hook already sends through Twilio.
- Choosing Mobile Message needs one more code phase: only the Twilio adapter is built. Nothing was written for it.

## Owner steps, in order

**Do not enable the Phone provider in Supabase (step 5) before the hook secret and the sender variables are live (steps 3 and 4). Until then every text request fails for the visitor.**

1. Confirm the prerequisites for an alphanumeric sender: an ABN, the ABR authorised contact, a myID at Standard strength, and a registered business name or company name "Spectrum Web Co" (not only a trading name). Without them use a numeric sender.
2. Choose the provider. Recommended: Mobile Message (sign up, buy the first pack within 30 days of signup, request sender ID `SpectrumWeb` under Settings, Sender IDs, confirm the emailed ACMA request in ACMA Assist, add a dedicated number as the fallback sender, create an API key under Settings, API). Alternative: keep Twilio and upgrade the account.
3. Vercel (Production) variables, names only: `AUTH_SMS_SENDER` (`SpectrumWeb` or a number), `SEND_SMS_HOOK_SECRET`, and the provider credentials (today `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`, with `TWILIO_FROM` kept for meeting texts; Mobile Message would add `MOBILE_MESSAGE_API_USERNAME` and `MOBILE_MESSAGE_API_PASSWORD` in the follow-up phase). Redeploy.
4. Supabase Dashboard, Authentication, Hooks, Send SMS hook: HTTPS, `https://www.spectrumweb.co/api/auth/sms-hook`, generate the secret and store it as `SEND_SMS_HOOK_SECRET`.
5. Authentication, Sign In / Providers, Phone: Enable (this sets `external_phone_enabled`). SMS OTP expiry 300 seconds and OTP length 6: the hook and the client assume both (see [sms.md](./sms.md)).
6. Authentication, Rate Limits: lower the SMS limit to about 10 an hour (it is 30 now, project-wide) and raise the email limit well above 2 an hour.
7. Twilio, if Twilio sends the codes: keep Geo Permissions on Australia only, create a usage trigger with a webhook that suspends the account (Twilio has no hard spend cap), and review the paid SMS pumping protection before enabling it.
8. CAPTCHA: **do not enable it yet.** It is a project-wide Supabase switch and only the text panel sends a Turnstile token; the email panel and both wallet grants send none, so enabling it breaks email and wallet sign-in here and any other app on the shared project that sends no token (security review SEC-02). Wiring tokens into email and wallet sign-in is a tracked follow-up, not built. When that lands and the other apps are checked: create a Turnstile widget in Cloudflare, set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` in Vercel and rebuild (Next inlines it at build time), then turn on CAPTCHA protection in Supabase (Authentication, Protection).
9. Test from a real Australian phone: the code arrives, the sender name shows (an alphanumeric sender shows "Unverified" until the register entry is confirmed), and the code is accepted.

## Cost drivers

- Price per text: see the matrix. Each sign-in is one text, and a resend is another.
- Number rental if a numeric sender is used (Twilio US$8.25 a month; Mobile Message's first number is free).
- Abuse volume. The hook refuses non-Australian numbers, so no international text is sent. It runs after GoTrue has created the unconfirmed phone user and spent its rate limit, though, so a direct caller using the public key can still burn the project-wide budget with foreign numbers and no text leaving (security review SEC-10a). What remains is Australian text-bombing. At the live limit of 30 an hour, project-wide, the worst case is 720 texts a day: about A$29 a day at 4 cents (as quoted, currency not converted), roughly twice that on Twilio. Lowering the limit to about 10 an hour tightens it. The real controls today are the Australia-only check, the Supabase rate limits, and provider-side geo permissions and spend alerts; CAPTCHA is not one of them until it is wired (step 8).
- Spending caps: Mobile Message is prepaid, so the balance is the cap. Twilio has none; a usage trigger that suspends the account is the control, and turning off auto-recharge does not stop spend.
- Not built, recommended later: per-number and per-IP caps in the hook (they need a store and a design the owner has not asked for; `metadata.ip_address` on hosted Supabase is unconfirmed).

## Risks

- Text-bombing exhausting the budget, and the project-wide 30 an hour limit locking real users out while it is exhausted.
- An "Unverified" label until the sender ID is registered and confirmed.
- A provider outage: the visitor sees a message that offers another method; the other sign-in methods are unaffected.
- CAPTCHA, if enabled project-wide before email and wallet sign-in send tokens, breaking them and the other apps on the shared project.
- Enabling the Phone provider before the hook is ready, which gives every visitor a failure.
- An old phone that cannot run the Turnstile widget. Its minimum browser support was not researched; the widget failing shows a clear error and the other methods stay available.
- Provider facts and prices change; this record is dated and every figure is a quote, not a contract.

## Free alternatives (decision inputs only; none are built here)

- Google, X and wallets: already sign-in methods.
- Email links once the 2 an hour limit is raised.
- Telegram login: a custom OIDC provider in Supabase (Telegram's discovery document lists the `phone` scope; the phone number is returned only on the user's consent); the user needs Telegram and the mobile experience is untested.
- Passkeys: beta, and a returning-user path, not a first sign-in.
- TOTP: a second step only.

## What was not verified

Real delivery to a handset; ACMA's own text; Telnyx and Vonage official Australian rates; Plivo's custom-sender plan claim; AWS's and Vonage's official pages; whether Mobile Message's free credits work through the API; Turnstile on old browsers; whether hosted GoTrue exposes `metadata.uuid` and keeps the "after N seconds" wording of its rate-limit message.
