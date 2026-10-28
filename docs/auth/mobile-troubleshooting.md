# Mobile sign-in troubleshooting

How to read this page: each row is a symptom, its most likely cause, and what to do. **Nothing here was reproduced on a phone**: no device was available when this was written, so causes marked *unreproduced* are ranked hypotheses from code, live configuration and public reports, and every device check is still open ([owner-checklist.md](./owner-checklist.md)). Start with `node --env-file=.env.local scripts/auth-doctor.mjs` ([AUTH-SETUP.md](../../AUTH-SETUP.md)) and the reference id on the failed screen ("Reading a reference id", below).

## Google and X

| Symptom | Cause | Action |
| --- | --- | --- |
| Tapping Google opens Gmail, then the member "sends emails" and finally logs in | *Unreproduced.* Ranked likely causes: (1) the Google account uses 2-step verification by **Google prompt**, which Google delivers to the Gmail, Google, YouTube or Photos app, so the visitor is moved into that app mid-sign-in ([Google's explanation](https://support.google.com/accounts/answer/7026266)); (2) the login page was opened from a link inside Gmail (a Custom Tab on Android, an embedded Safari view on iOS) and Google's step happened in that view; (3) a failed Google step pushed the visitor to the email-link fallback, which the old screen offered. Ruled out: an Apple Universal Link or Android App Link claiming `accounts.google.com` (the association files do not). | Google and X no longer have an email path in this code (`app/auth/start/[provider]/route.ts`), so (3) is gone. For (1) and (2) ask the owner: phone model, system and browser version; whether the page was opened by a typed address or a link in Gmail; whether the Google account's 2-step method is "Google prompt". To test (1), set the 2-step method to something other than Google prompt and retry. After a return that did not pass through our callback, the Google key shows a hint to finish the approval and tap Google again. |
| "Open this page in your browser" notice, or Google refuses with a disallowed-browser style error | Google forbids sign-in inside an embedded browser ([policy](https://developers.google.com/identity/protocols/oauth2/policies#browsers)). Instagram, Facebook, Messenger, Threads, TikTok, Snapchat, LinkedIn, X, Line, WeChat, Kakao, Pinterest and generic Android WebViews are detected after the page loads. | Use the notice: Copy link, Open in Chrome (Android), or Show the keys anyway. Email, text and wallet keys stay. Gmail's own tab is **not detectable** (it presents as normal Chrome or Safari): open the page in the browser by typing the address. See [oauth.md](./oauth.md). |
| Back on `/login` with "interrupted" after switching apps | The PKCE verifier cookie or the Supabase flow state was lost or expired: the approval took longer than the sign-in state's lifetime, the page was reloaded by a low-memory phone, or the callback opened in a **different browser** from the one that started it (the cookie belongs to one browser and one host). | Tap the key again and finish in the same browser. Check that `NEXT_PUBLIC_SITE_URL` equals the host the visitor uses (and is unset on previews) and that Supabase's Redirect URLs match ([oauth.md](./oauth.md)). |
| X: "this page doesn't exist" (404) | X's authorize page reports a 404 for a visitor who is not logged in to x.com in that mobile browser (X staff, April 2026: [thread 262920](https://devcommunity.x.com/t/oauth-2-0-authorization-endpoint-returning-page-doesnt-exist-for-all-apps/262920)). External; the code cannot change it. | Log in at x.com in the same browser first, then tap X again. The keys show a one-line hint after a return without finishing. |
| X: "Something went wrong" after the consent screen | Reported to X for mobile browsers in October 2026 ([thread 277874](https://devcommunity.x.com/t/oauth-2-0-authorization-fails-after-consent-before-callback-app-id-33519619/277874)); no fix seen. External. | Nothing on our side influences it. Use another method, or try again from desktop. Whether it happens on the owner's phone is not verified. |
| X signs in but the account has no email | X returned none. | Expected when **Allow users without an email** (`external_x_email_optional`) is on; the member's label is `@handle`. If it is off Supabase refuses the sign-in ("error getting user email"); turn it on (`config.x_email_optional`). The newsletter route answers that a member needs an email. |
| X shows as unavailable ("Soon") although the provider is on | Hosted `/auth/v1/settings` reports only the legacy `twitter` flag (false) and no `x` key; the site's availability check reads those two keys. The doctor flags it (`x.enabled` `settings_report_off`) while `x.redirect` passes. | Not an owner dashboard problem. Recorded as a code follow-up in [owner-checklist.md](./owner-checklist.md). |

## Wallets

| Symptom | Cause | Action |
| --- | --- | --- |
| "No wallet found" on a phone browser | Mobile browsers have no wallet extension, so there is no injected provider. | Use the open-in-wallet links under the wallet key: each opens this page inside the wallet app's own browser, where the wallet injects its provider. Links must be **tapped**, not pasted into the address bar. "Other wallets" (a WalletConnect-style catch-all) appears only when `NEXT_PUBLIC_REOWN_PROJECT_ID` is set. |
| The wallet app did not open | The app is not installed, or the link scheme is blocked by the browser or an in-app view (iOS return-to-Safari behaviour and Samsung Internet are unverified). | A "didn't open" hint appears after about 2 seconds of the page staying visible; pick another wallet or install the app. Per-wallet link facts and what is unverified: [wallets.md](./wallets.md). |
| Signature rejected (`request_rejected`) | The visitor declined in the wallet. | Quiet: the sheet returns to the list. Tap the wallet again. |
| Wallet locked (`wallet_locked`) | EIP-1193 `4100` or an empty account list: the wallet is locked or has no account connected. | Unlock the wallet and retry. |
| Request already pending (`request_pending`) | EIP-1193 `-32002`: a wallet prompt is already open. | Open the wallet app and answer or dismiss the earlier prompt. |
| Contract wallet refused (`unsupported_account`) | A signature that is not a standard EOA signature (Safe, Base Account). Supabase verifies EOAs only. | Use an EOA wallet. Not planned ([architecture.md](./architecture.md)). |
| Signs, then fails (`signature_invalid`, `wallet_server_failed`) | The message's domain or URI is not on Supabase's redirect allow-list, the time window passed, or Web3 is switched off for that chain. | Check `https://www.spectrumweb.co/**` is in the redirect list and both Web3 chains are on (`config.web3`, `config.redirects`). A preview host is not supported for wallets. |

## Text code

| Symptom | Cause | Action |
| --- | --- | --- |
| The Phone key reads "Soon" | The Phone provider is off in Supabase (`external_phone_enabled` false). The screen is honest about it on purpose. | Owner step, in order: [AUTH-SETUP.md](../../AUTH-SETUP.md) §2 and [sms-decision.md](./sms-decision.md). Doctor: `phone.enabled`, `config.phone_hook`. |
| "We can't send texts right now" (`sms_unavailable`) | Supabase answered `phone_provider_disabled`, `sms_send_failed` or `otp_disabled`, or the hook failed. | Check the Phone provider, that the hook is enabled and points at the site, `SEND_SMS_HOOK_SECRET` matches, the sender and provider variables exist, and the hook log lines ([sms.md](./sms.md)). `sms.hook` `FAIL not_deployed` means the route is missing. |
| A code never arrives | The project-wide SMS limit (`rate_limit_sms_sent`, 30 an hour live, shared with other apps) is spent; the sender shows as "Unverified" or is filtered; the provider's balance or account is the problem; the number is not an Australian mobile (refused before sending). | Look at the hook log (`"method":"phone"`), the provider's console and the rate-limit setting. An unregistered alphanumeric sender is labelled "Unverified" since 1 July 2026 ([sms-decision.md](./sms-decision.md)). |
| "Too many attempts" with a wait | A rate limit: per user, per IP, or the hourly project limit. | Wait for the shown time. Raising limits is a project-wide change. |
| The code is "expired" at once | The dashboard expiry and the app's 300 seconds have drifted apart. | Set the OTP expiry to 300 s and length 6 in Supabase ([sms.md](./sms.md), "Constants that must stay in step"). |
| "The security check didn't pass" | Turnstile did not load or was rejected. | Check `NEXT_PUBLIC_TURNSTILE_SITE_KEY` was set at **build** time, the widget's allowed hostnames, and that Supabase CAPTCHA uses the same Turnstile secret. An old phone that cannot run the widget is untested. |

## Email link

| Symptom | Cause | Action |
| --- | --- | --- |
| The link never arrives or the screen says too many attempts | `rate_limit_email_sent` was **2 per hour**, project-wide, on 2026-10-28, shared with every app on the project. | Raise it ([AUTH-SETUP.md](../../AUTH-SETUP.md) §5; doctor `config.email_rate`). |
| The email arrives from Supabase's default sender or unbranded | The Send Email hook is off or failing, so Supabase falls back to its own mailer. | `email.hook` and `config.hooks`; Vercel logs filtered on `auth email hook`. |
| The link opens but you land on `/login` with an error | The link was opened in a different browser from the one that asked for it, was already used, or expired (mail scanners may pre-fetch single-use links [INFERENCE]). | Request a new link and open it in the same browser. |

## The old-phone support floor

The floor is Next 16's default targets, with no `browserslist` and no polyfills: **Safari 16.4, Chrome 94, Samsung Internet 17, Firefox 93.** It is that high, because Next's own first-load chunk contains a class static block (its error boundary), which a browser below those versions cannot parse. A parse error kills the chunk, and the whole page never hydrates. Measured on 2026-10-28 by parsing all 134 built client chunks of a production build for the syntax each one uses.

**Phones below the floor:** iPhone 7 and older (the last iOS for them is 15.8), any iPhone on iOS 16.0 to 16.3, Android phones whose Chrome or WebView stopped updating at 93 or older (common on Android 7 to 9), Samsung Internet 16 and older, Firefox 92 and older.

**What such a phone sees.** The server HTML only, which still works in part:

- Google and X are plain links to the server start route, so they work.
- The wallet app links (nine of them, Ethereum and Solana) are plain links in a section that is open by default, so they work.
- Email, text and wallet keys do nothing, because they need the page's scripts. The page says so in one line under the keys: "Email, text and wallet sign-in need this page's scripts, which haven't started. Google, X and the wallet app links below still work." The same line shows for a few seconds on a slow phone that does start, and disappears when the scripts start.
- The 3D stage never starts; the CSS cube shows instead.

**How to check a phone.** iPhone: Settings, General, About, "iOS Version" (16.4 or later passes). Android Chrome: open `chrome://version` (94 or later), or Settings, Apps, Chrome. Samsung Internet: menu, Settings, About Samsung Internet (17 or later). Otherwise ask for the model, the system version and the browser name, and look for the sentence above on the page.

**A tap that fails to start the wallet library on a phone that does hydrate** (flaky data, a retired chunk) shows "The wallet connector didn't load" with a Try again button; Google, X and email stay usable. If something else throws, `app/login/error.tsx` shows a short page with Try again and a contact link instead of Next's blank error.

Live probes showed Google's and X's authorize pages answering `200` for Chrome 80 and iOS 12 Safari user agents, so the provider side is not the limit. The other parts of the page that need newer CSS fail one rule at a time and never blank the page (the sticky stage, `clamp()`, `inset`, flex `gap`); only below Safari 14.1 / Chrome 87 does the wallet sheet's `inset: 0` matter, and that is under the JavaScript floor anyway. Lowering the floor (a `browserslist` with Chrome 80 / Safari 13.4) is possible but unverified: re-run the chunk parse first, and expect larger bundles and the CSS items above to start to bite.

## Reading a reference id

Every failure on `/login` shows a reference (8 lowercase letters and digits). The **Support details** block, which appears only after a failure, repeats it with the method, the error code, a coarse device class and a yes/no list of browser capabilities, and has a Copy button (with a select-by-hand fallback for old WebViews). It never contains an address, email, phone number, token, code, signature or the raw user agent.

To trace one:

1. Ask for the reference (or read `ref` from the `/login?error=…&ref=…` URL after a Google, X or link failure).
2. **Vercel** → Logs: search for the reference. Auth lines are JSON with `"scope":"auth"`, an `event` (`sign_in`, `callback`, `notice`, `support`, `environment`), a `method`, an `outcome`, a `code`, a `uaClass` such as `ios-safari`, and a status. Text-code hook lines add `"method":"phone"` on the `/api/auth/sms-hook` route; email-hook lines read `auth email hook`.
3. **Supabase** → Logs → Auth: filter on the path (`/callback`, `/verify`, `/otp`, `/token`) and status 400 or above near the same time. The `error_code` field names the case (the mapping to our codes is `lib/auth/core/errors.ts` and the lane `codes.ts` files).

What is **never** logged: tokens, codes, signatures, verifiers, full phone numbers, wallet addresses, emails, the user id, the raw user agent or any URL query. The logger redacts JWT shapes, emails, addresses, long opaque strings and phone numbers even if a caller makes a mistake.
