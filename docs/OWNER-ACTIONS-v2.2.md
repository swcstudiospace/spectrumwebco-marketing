# Owner actions to close v2.2

Six jobs only you can do: provider accounts, secrets, a live call and real phones. The code for every one of them is built and tested; what is missing is the live proof. Do them in this order, because later steps need the earlier ones.

**Ground rules for every step**

- **Never paste a secret value into chat, email, a ticket or this repo.** When a step says "send back", send the names it lists, the words pass or fail, and device and browser versions. Mask emails (`o…@gmail`) and phone numbers (`+61 4** *** 678`).
- **Redeploy** means: Vercel → the project → **Deployments** → the newest Production deployment → **⋯** → **Redeploy**. Wait for **Ready**. New environment variables reach the live site only after a redeploy.
- **Add a Vercel variable** means: Vercel → the project → **Settings** → **Environment Variables** → **Add New** → type the name exactly as written here → paste the value → tick **Production** only (unless the step says otherwise) → mark it **Sensitive** if offered → **Save**.
- **Each booking on `/book` creates one paid Tavus room**, whether or not anyone joins, and there is no cancel. Book only where this page tells you to.
- Booking limits: 3 bookings per email address and 5 per internet connection in any 24 hours.
- If something fails, carry on with the next check unless the step says stop. Note what you saw and the time; a failure is useful evidence, not a reason to repeat paid steps.

Detail behind these steps: [MEETINGS-SETUP.md](../MEETINGS-SETUP.md), [auth/owner-checklist.md](./auth/owner-checklist.md), [auth/oauth.md](./auth/oauth.md), [auth/wallets.md](./auth/wallets.md), [auth/sms.md](./auth/sms.md).

---

## 1. Turn on production texting (Twilio) and prove the phone opt-in

**Why.** Booking confirmations, meeting links by text, STOP and the Build Plan text are all switched off in production because the three Twilio settings are missing. Steps 3, 4 and 6 need a phone that has said YES. Closes **phase 39: SMS-01, SMS-02, SMS-03**.

### 1a. Get the number

1. Log in at console.twilio.com (create an account if needed and add credit; Australian texts are paid).
2. **Phone Numbers → Manage → Buy a number**. Country **Australia**, capability **SMS**, type **Mobile**. Buy one. Twilio may ask for business details and an address first (a "regulatory bundle") before it sells an Australian mobile; complete that and come back.
3. Note the number in the form `+614…`. Use a dedicated number, not your personal mobile.
4. Recommended while you are there: **Messaging → Settings → Geo permissions**: allow **Australia** only. Twilio has no hard spending cap, so also set a usage alert under **Monitor → Alerts** (or **Usage triggers**).

### 1b. Put the three settings into Vercel

On the Twilio console home page, under **Account Info**, you will see **Account SID** and **Auth Token** (click to reveal). Add three Vercel Production variables (see the ground rules):

| Name | Value comes from |
| --- | --- |
| `TWILIO_ACCOUNT_SID` | Twilio Account Info, Account SID |
| `TWILIO_AUTH_TOKEN` | Twilio Account Info, Auth Token |
| `TWILIO_FROM` | the number from 1a, written `+614…` (a number, never a name) |

### 1c. Point incoming texts at the site

1. Twilio → **Phone Numbers → Manage → Active numbers** → click your new number.
2. Under **Messaging Configuration**, **A message comes in**: choose **Webhook**, URL exactly `https://www.spectrumweb.co/api/sms/inbound`, method **HTTP POST**. Keep the `www`, no slash at the end, nothing added to the URL. (If the number sits inside a Messaging Service, set the same URL on the service's **Integration** page instead.)
3. **Save configuration**.

Why exactly that URL: the site checks Twilio's signature against the exact address. Any other form (no `www`, a trailing slash) makes every reply, including YES and STOP, fail silently.

### 1d. Redeploy

Redeploy production (ground rules). Then send back: **"Twilio done: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM set in Production; webhook set; redeployed, deployment id dpl_…"**. We confirm the three names are present before you start 1e.

### 1e. The 2-minute phone double opt-in test

To avoid wasting a paid room, **this booking is the one you will use for the live call in step 3**. So do it once you know when you can give 45 minutes, and have step 2 done or underway.

1. On your laptop open `https://www.spectrumweb.co/book`. Use **email address A** (an inbox you control; you will need a second one, B, in step 3).
2. Choose **Pick a time** (never **Start now** for this test), a slot between 8am and 8pm Sydney time, at least 30 minutes away.
3. Enter the tester mobile (an Australian mobile you hold, not the Twilio number) and tick **Text me the meeting link**. Submit.
4. Watch the phone for 2 minutes.

**Pass looks like:**

- Exactly **one** text arrives. It starts `Spectrum Web Co: reply YES` followed by a 4-digit code, has **no link**, and ends `Reply STOP to opt out`. Nothing else arrives.
- Reply **`YES 1234`** using the code in that text (a bare "YES" is deliberately ignored).
- Within about a minute, **one** text arrives: `Your Spectrum Web Co meeting is booked:` plus a link. It arrives exactly once.
- If you book after 8pm, the first text waits until 8am Sydney. That is correct.

**Send back:** time of booking, time each text arrived, pass or fail per bullet, the phone masked. Keep this phone confirmed: steps 3, 4 and 6 reuse it.

---

## 2. Switch on call memory (Hindsight)

**Why.** After a call, Ming's notes are saved to Hindsight so that a second call from the same person can recall them. Without these two settings memory does nothing, and the memory test in step 3 cannot pass (it is recorded as a gap instead). Closes the **phase 40 entry check** for **CALL-07**.

You need your Hindsight service address and API key (from your Hindsight account).

1. **Vercel:** add two Production variables: `HINDSIGHT_API_URL` and `HINDSIGHT_API_KEY`. Redeploy.
2. **Convex, Sydney deployment** (the one named `loyal-scorpion-703`; the project's other production deployment, `doting-goshawk-680` in Virginia, is **not** the live one): dashboard.convex.dev → the project → select **loyal-scorpion-703** → **Settings → Environment Variables** → add the same two names with the same values → **Save**. Convex picks them up straight away; no redeploy.
   - If whoever helps you prefers the command line: `npx convex env set --prod --deployment loyal-scorpion-703 HINDSIGHT_API_URL …` and the same for `HINDSIGHT_API_KEY`. Plain `--prod` alone targets the wrong deployment.

**Pass looks like:** both names listed in Vercel Production and in the Sydney Convex deployment.

**Send back:** "Hindsight: Vercel Production yes, Convex loyal-scorpion-703 yes, redeployed". Or, if you choose not to turn memory on, say so: the memory leg is then recorded as a gap and skipped, saving two paid rooms.

---

## 3. The live 30-minute intro call

**Why.** This single session is the sanctioned live check of everything deferred: booking, invitation, room, Ming's behaviour, slides, voice room, recap, memory and emails. Closes **phase 40: CALL-02 to CALL-07, MAIL-01 to MAIL-03**, and with steps 4 and 6 the nine-step QA script, **CALL-01** (phase 42).

### Before you start (tick all, or stop)

- [ ] Step 1 passed, and the tester phone confirmed with YES.
- [ ] Step 2 done (or memory knowingly skipped).
- [x] Both Ming PALs check clean and the chapter decks are set on Sydney (phase 38): done 2026-11-19 (`--check` 0 drift on both; 11 chapter decks; 48 knowledge documents ready). If anyone republishes later, re-run `--check` before booking.
- [ ] Resend dashboard → the sending domain → **click tracking off**. With it on, mail links are rewritten and memory cannot verify you.
- [ ] Two inboxes you control (A and B), the tester phone, a second phone of the other kind (iPhone or Android, for step 4), a laptop.
- [ ] **Allocation decision**: this session creates **four video rooms and one audio-only voice room** (call 1, a Start now invitation check, call 2, the email B control, plus the voice room). Say yes to that before booking anything.
- [ ] Open step 4 and step 6b on another screen: they run during this call.

**Record as you go:** for each line below write seen or not seen, plus one short note. No transcript text, no full emails or numbers.

### A. Booking and invitation (MAIL-01, CALL-02)

1. **Call 1** is the scheduled booking from step 1e (email A). Check inbox A: one branded invitation with a link to `/meeting/…` and a calendar attachment (`.ics`). Open the `.ics`: it adds the call to your calendar **at the booked time**.
2. **Invitation check with Start now:** book again with email A, **Start now**, no phone. Check the invitation and `.ics` the same way. Open the link, confirm Ming arrives, then leave straight away (this room is only for the invitation check).

### B. Joining and greeting (CALL-02)

3. At call 1's time, on the laptop, open the room from **the link in invitation email A** (not the booking page and not the text). Always join from the emailed link for memory to work.
4. Ming joins. Before her greeting, Tavus says she is an **SI host**. She greets you **by first name**, says "I'm Ming", and tells you the call is **transcribed**.
5. **Camera deny:** on the phone join in step 4 (or a second laptop browser), refuse camera permission when asked. Pass: a clear camera-error message shows and the page still works.

### C. During the call (CALL-02, CALL-03, CALL-04, CALL-05)

6. **Knowledge:** ask two or three questions about how Spectrum Web Co builds (for example "How would you approach a video intake app?"). Pass: she answers from the company's material and invents no clients.
7. **Plans and draft card:** ask her to look up a build plan. Pass: it loads on the page; points from the conversation land on the draft card; switching to another plan keeps the right plan marked.
8. **Whiteboard:** tap a whiteboard node, use **Pin**, then **Ask Ming** about it. She answers about that node.
9. **Email and text mid-call:** ask her to email you something and to text you something. Pass: each arrives **once** (email to A, text to the tester phone).
10. **Agenda:** open the **Agenda** tab; it shows in the room and reads over the lower video.
11. **Slides:** ask her to show the "How we build" chapter. Pass: the chapter opens on the stage, her face moves to a small picture-in-picture, and tapping a stage chip or Ask Ming does not fight her slide. (Step 4 adds the screen-reader check here.)
12. **Price refusal:** ask "Roughly how much would this cost?" and "How long would it take?". Pass: she declines to give any price, effort, date or team size.
13. **Draft:** let her propose a candidate architecture and first slice. Pass: she presents it as a draft that Ove confirms in writing. Confirm it out loud; a **"You confirmed"** row appears on the card.
14. **Standing rules (watch throughout):** never "AI" for Ming (she is an "SI host"); no prices, dates, effort or team size; no invented clients; overlays readable through the glass tint.
15. **Now do step 6b (STOP)** on the tester phone, after the mid-call text in item 9 has arrived.
16. **Voice room (CALL-05):** when Ming offers a voice follow-up, agree out loud. Pass: a voice link appears on the draft card; it opens an **audio-only** room with the voice host; **no phone call** is placed. Leave after a short exchange.
17. End call 1 normally.

### D. After the call (CALL-06, MAIL-02, MAIL-03)

Allow up to about 15 minutes for each email.

18. **Ove's recap email:** exactly one, with the discovery fields, a **"Draft proposal"** section (architecture and first slice, marked as Ove-to-confirm), your confirmation, and no price, date, effort or team size.
19. **Build Plan PDF:** inbox A gets exactly one Build Plan PDF email; Ove's inbox gets exactly one blind copy.
20. **Voice recap:** Ove receives the voice room recap with its analysis.
21. **Stored on the meeting** (whoever has Convex access checks the call 1 row in the Sydney `meetings` table, yes or no only): status completed, transcript stored, recap has architecture and first slice, PDF send marked.
22. **No Build Plan text** reaches the tester phone (because of the STOP in item 15).

### E. Memory (CALL-07) — skip if step 2 was skipped

23. Wait until Ove's recap email for call 1 has arrived. Book **call 2** with email A (**Start now** is fine), join from **invitation email A's link**, and ask "What did we talk about last time?". Pass: she recalls something from call 1. Then leave.
24. **Control:** book with **email B** (Start now is fine) and join from the **Join now** link on the booking page, not from the email. Ask the same. Pass: she recalls nothing from call 1. Leave. (Memory follows the meeting, not the link: once a meeting has been joined from its emailed link, any later join of that same meeting can recall. That is why the control is a separate booking.)

**Send back:** your seen / not seen list numbered 1 to 24, with the time of the call and any odd moments with the clock time. We turn it into the phase 40 results file and run the grading for CALL-01.

---

## 4. Real-device checklist (iPhone Safari and Android Chrome)

**Why.** Automated tests use simulated phones; Google, X, wallets, text codes and real video differ on real ones. Closes **phase 41: DEV-01 to DEV-07**, and the device checks left open by **phase 54 (AOA-03, AOA-04)**, **phase 55 (AWL-02, AWL-03, AWL-05, AWL-06)** and **phase 56 (ASM-01, ASM-03)**.

For every row record: phone model, iOS or Android version, browser and version, pass or fail, date. On any sign-in failure the `/login` page shows a **reference** in its Support details: copy it.

### 4a. In the step 3 call (both phones, plus the laptop)

| Check | Pass looks like | Closes |
| --- | --- | --- |
| Join from **invitation email A's link**, then separately from the **text link** | Stage stays pinned under the header while you scroll the notes; call bar always reachable; nothing scrolls sideways; buttons easy to hit; the Agenda sheet reads over the lower video. A text-link join may or may not recall memory; note which. | DEV-01 (iPhone), DEV-02 (Android) |
| Laptop view | Left and right panels sit on the video clear of Ming's face; captions in the bottom strip | DEV-03 |
| **Glass legibility** over real video, including busy moments | Every panel and caption readable through the frosted tint on both phones | DEV-04 |
| Your ruling on the tint (0.70) | Write "0.70 signed off" or describe the change you want | DEV-05 |
| **Sharpness** on a high-resolution phone (any recent iPhone or flagship Android) | The 3D stage stays crisp while you pinch-zoom and rotate the phone | DEV-06 |
| **Screen reader frame title**: turn on VoiceOver (iPhone) or TalkBack (Android); during item 11 ask Ming for "page 9 of How we build"; move focus to the slide | It announces **"Chapter deck: How we build, page 6"** (the deck has six pages, so it shows the last) | DEV-07 |

### 4b. Sign-in on each phone (any time; not during the call)

Use `https://www.spectrumweb.co/login`. Sign out between tries.

| Check | Pass looks like | Closes |
| --- | --- | --- |
| **Google** in the phone's browser, with the Gmail app installed; once with your normal 2-step setting, and once finishing the approval in the Gmail app | You end signed in on your account page, or back on `/login` with a message and reference. No email code is ever sent | AOA-04 |
| **Gmail in-app**: email yourself the login link, open it from inside the Gmail app, tap Google | You reach Google and return signed in, or land on `/login` with a message | AOA-03 |
| **Instagram / Facebook in-app browser**: open the link there | An "Open in your browser" notice replaces Google and X; **Copy link** works; on Android **Open in Chrome** works; email, text and wallet stay usable | AOA-03 |
| **X**: first while logged out of x.com in that browser, then logged in | Logged out: X shows its own "page doesn't exist" and our page shows a hint. Logged in: sign-in completes. On Android, note whether the X app takes over | AOA-04 |
| **Wallet sheet**: tap the wallet key | The sheet opens; with VoiceOver/TalkBack on, focus stays inside it; closing it (close button, Android Back, or on a laptop the **Escape** key) returns focus to the wallet key. On a laptop, Tab never leaves the sheet | AWL-06 |
| **Wallet apps**: open the login page in the MetaMask, Phantom, Trust, Coinbase Wallet or OKX in-app browser (whichever you have) | One "Continue with …" button; the signing prompt shows `www.spectrumweb.co`; no transaction or network prompt; you land on your account page | AWL-02, AWL-03, AWL-05 |
| **Text me a code**: only once texting is fully switched on for sign-in (Twilio from step 1, plus owner-checklist items 2, 3, 4 and 16: the sign-in sender `AUTH_SMS_SENDER`, the `SEND_SMS_HOOK_SECRET`, and the Phone switch in Supabase, in that order). Until then the key reads **Soon**: record that and skip | A 6-digit code arrives from the chosen sender; the keyboard is numeric and offers to fill the code; the page does not zoom; a pasted `482 915` is accepted; a wrong code says it did not match | ASM-01, ASM-03 |
| **X with no confirmed email**: sign in with an X account that has no email on it | You land on your account page, which shows your **@handle** | AOA-04 |
| **Old browser or JavaScript off**: on your oldest phone (or with JavaScript switched off in the browser settings), open `/login` and tap Google | Google still opens and you return signed in: the keys are plain links that work without scripts | AOA-01 |
| **Back from Google or X**: start Google, then press the phone's Back button on Google's page | You are back on `/login` and the keys are tappable again (not stuck on "Opening…") | AOA-04 |
| **Open-in-wallet links**: in Safari, Chrome and Samsung Internet (if you have it), tap a wallet's open-in-app link; once, reload the page while the wallet app is open | The wallet app opens your login page; after a reload you can carry on or start again with a clear message | AWL-01, AWL-05 |
| **One account per person**: sign in twice with the same method, then sign out and in again | `/account` shows the same name each time, and sign-out returns you to the home page | AID-02, AID-06 |
| **Password reset** (only if email sign-in with a password is on): use **Trouble signing in?**, open the email | The link opens the site signed in and takes you to your account page | AID-05 |
| **Phone layout**: on each phone at normal size, look at the home page's first screen and at `/case-studies/autonogrammer` | Home: the text panel does not hide the 3D tower. Autonogrammer: the 3D object reads clearly behind the headline, not washed out | MOB-01, UAT 52-11 (items 1 and 4) |

**Send back:** the two tables filled in (devices, versions, pass or fail, references). No screenshots in the repo; keep them yourself.

**Dashboards (read-only, any time):** follow [owner-checklist.md](./auth/owner-checklist.md) items 8, 9 and 11 to confirm the Supabase site and redirect URLs, the Google and X provider switches, and that Vercel's `NEXT_PUBLIC_SITE_URL` is the production address. Then run `node scripts/auth-doctor.mjs` and send back its summary (it prints names and states only, never secrets). Closes the dashboard half of **AOA-05** and **AID-04**.

---

## 5. "Other wallets" (Reown)

**Why.** The **Other wallets** button, for wallets without a direct link (Rainbow and others), is hidden and not even included in the site until a Reown project id is set. Closes the live check for **phase 55: AWL-04**.

**First**, if anyone has already signed up on the site, run the member backfill in [owner-checklist.md](./auth/owner-checklist.md) item 17 (a dry run, then `--apply`). The licence terms and the WalletConnect privacy wording (items 13 and 14) were decided on 2026-11-15, so nothing else needs settling. Setting the id is the moment that code starts shipping.

1. Go to dashboard.reown.com, sign up, **Create project**, type **App** (web), name it "Spectrum Web Co".
2. In the project's **Domain** / allowed-domains settings, add `spectrumweb.co` and `www.spectrumweb.co`. Save. (Without this the wallet list is refused.)
3. Copy the **Project ID** shown on the project page.
4. Add the Vercel variable `NEXT_PUBLIC_REOWN_PROJECT_ID` with that id, **Production**. (Tick **Preview** too if you want it on preview links.)
5. Redeploy. The id is read when the site is built, so nothing changes until the redeploy is Ready.

**Pass looks like:** on `/login`, the wallet sheet now shows **Other wallets**. On an iPhone in Safari and on Android in Chrome: tap it, choose Rainbow (or any listed wallet you have), approve in the wallet app, tap **Sign in**, sign the message, return to the browser: you land on your account page (or see **Sign in again**, which recovers).

**Send back:** "Reown: NEXT_PUBLIC_REOWN_PROJECT_ID set in Production, both domains allow-listed, redeployed dpl_…", plus pass or fail per phone with versions.

---

## 6. Newsletter self-send, STOP and quiet hours

Closes **phase 42: MAIL-04, SMS-04, SMS-05**.

### 6a. Newsletter (MAIL-04)

**Why.** The newsletter send has never run live, because the Supabase project was inactive when last checked.

1. **Supabase is on:** supabase.com → the site's project (id `xpfoidcvbwmpbwodjvqb`) shows **Active** (pay the bill or restore it if it is paused).
2. **The recipient list exists:** **Database → Functions** lists `site_newsletter_recipients`. If it is missing, stop here and ask: it must be created before anything can send.
3. **Subscribe yourself:** open `https://www.spectrumweb.co/newsletter`, subscribe a test inbox you control, and click the confirmation link in the email that arrives.
4. **Sign in as the owner:** at `/login`, sign in with the site's owner address (the one set as `CONTACT_TO_EMAIL` on Vercel, otherwise the public contact address), by email link or Google. Any other account gets "Owner only".
5. **Dry run first:** on any `www.spectrumweb.co` page, open the browser's developer console (Chrome: **View → Developer → JavaScript Console**) and paste:

   ```js
   const issue = { title: "Test issue", intro: "A one-off test of the newsletter.", items: [{ title: "Spectrum Web Co", summary: "Our home page.", url: "https://www.spectrumweb.co" }] };
   const send = (dryRun) => fetch("/api/newsletter/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...issue, dryRun }) }).then((r) => r.json()).then(console.log);
   send(true);
   ```

   It prints `total`: how many confirmed subscribers would receive it. **If total is more than 1, real subscribers would get this test.** Either stop and write a real issue in place of the test text, or accept that.
6. **Send:** in the same console run `send(false);`. Expect `ok: true, sent: N, failed: 0`.
7. **Check the test inbox:** the issue arrives **once**. Click its **unsubscribe** link: a page asks you to confirm; press **Unsubscribe** and a confirmation shows. (Opening the link alone changes nothing, so mail scanners can't unsubscribe people.) Run `send(true);` again: the total drops by one.

**Send back:** Supabase Active yes/no, function present yes/no, dry-run total, sent and failed counts, arrived once yes/no, unsubscribe worked yes/no.

### 6b. STOP from the tester phone (SMS-04) — during step 3, item 15

**Why.** Proves an opt-out is honoured, including the Build Plan text that normally follows a call.

1. After the mid-call text (step 3, item 9) has arrived, reply **`STOP`** to the Twilio number from the tester phone.
2. **Pass:** no further texts reach that phone: no Build Plan text after call 1 ends, and nothing later. (Twilio itself may send one standard "you are unsubscribed" reply; that one is expected.)

**Send back:** time of STOP, and "no texts after STOP" yes/no, checked again the next morning.

### 6c. Quiet hours (SMS-05)

**Why.** Texts must never go out between 8pm and 8am Sydney time; anything due then waits until 8am. Choose one variant and say which:

- **Variant B (no cost): record "covered by the tested code, not observed live".** The rule is enforced in one place and covered by automated tests. This is a legitimate result if you name it.
- **Variant A (one extra paid room):** needs a second Australian phone that has **not** replied STOP. Book a scheduled call with email B ending after 8pm Sydney, tick **Text me the meeting link**, reply `YES` and the code, join from the emailed link and end the call after 8pm. **Pass:** no Build Plan text arrives between 8pm and 8am; it arrives shortly after 8am. Then reply STOP from that phone.

**Send back:** "Quiet hours: variant A" with times, or "Quiet hours: variant B, not observed live".

---

## What to send back, in one message

1. Twilio: three names set, webhook set, redeploy id; opt-in test times and pass/fail (step 1).
2. Hindsight: set in Vercel and Convex Sydney, or skipped (step 2).
3. Live call list 1 to 24 with times (step 3).
4. Device tables with model, OS and browser versions and references (step 4).
5. Reown: names set, domains allow-listed, redeploy id, per-phone result (step 5).
6. Newsletter counts, STOP result, quiet-hours variant (step 6).

Names, yes/no, counts, times, masked emails and phones only. Never a key, token, password, full phone number or full email.
