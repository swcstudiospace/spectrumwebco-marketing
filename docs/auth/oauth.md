# Google and X sign-in: owner checklist

Google and X sign-in run through Supabase Auth. This page lists every setting the flow depends on, what each failure
means, and how to read the logs. The code never writes to a hosted system: every item below is a **check for the
owner** in a dashboard, and none of them carries a value you should copy from this file. Names only.

## What the flow does

1. The Google or X key on `/login` is a plain same-tab link to `/auth/start/google` or `/auth/start/x`. It works
   before the page's JavaScript has loaded, and with JavaScript off.
2. `/auth/start/<provider>` asks Supabase for the provider's authorize URL with PKCE, stores the PKCE verifier in a
   cookie on the same response, and redirects the browser to the provider. Google is asked to show its account
   chooser (`prompt=select_account`); X gets no extra parameter. The route never reads the user agent to decide
   anything, and it never sends an email.
3. The provider sends the visitor to the Supabase callback (`/auth/v1/callback` on the project), and Supabase sends
   them on to our `/auth/callback` with a one-time `code`, or with `error`, `error_code` and `error_description`.
4. `/auth/callback` exchanges the code once, creates the member profile if it is new, and continues to the page the
   visitor wanted. Every failure ends on `/login` with an `error` code and a `ref` reference id (see
   [Reading failures](#reading-failures)).

The email link and account recovery use the same `/auth/callback` route without a `provider` hint; they are unchanged.

## Supabase Dashboard

Do these for the project that serves the site.

- **Authentication, URL Configuration, Site URL**: the canonical https origin of the site.
- **Authentication, URL Configuration, Redirect URLs**: one entry per environment, each ending in `/**`:

  | Environment | Redirect URL entry |
  | --- | --- |
  | Production | `<production origin>/auth/callback` with the `/**` glob |
  | Vercel preview | the preview host pattern with `/**` |
  | Local | `http://localhost:<port>/**`, only if you sign in locally |

  The start route adds `?next=...&provider=...` to the callback URL, so the entry must be a glob, not an exact URL.
- **Authentication, Providers, Google**: enabled, client id and client secret saved, **Skip nonce check** off.
- **Authentication, Providers, X (Twitter)**: enabled, client id and client secret saved, and **Allow users without
  an email** on. That switch is the setting the API calls `external_x_email_optional`. With it off, an X account
  that has no confirmed email cannot sign in at all (Supabase fails with "Error getting user email from external
  provider"). With it on, that account signs in as its own email-less user and the account page shows its `@handle`.
- **Authentication, Rate Limits**: the email-sent limit is shared by the whole project (and this project is shared
  with other apps). If the email link is meant to stay a usable fallback, raise it. Google and X never fall back to
  email in this code, so the limit does not affect them.
- **Manual linking** (`security_manual_linking_enabled`, off) controls only the `linkIdentity` API, which this code does not call. It does not switch off Supabase's automatic linking: identities that share one verified email are linked to a single user, so a Google sign-in and an email link for the same address are one member (https://supabase.com/docs/guides/auth/auth-identity-linking, read 2026-10-28; that page says automatic linking is by same email address and that linking to an unverified address is avoided). A wallet or phone member has no email identity and is never merged with an email member.
- **X and linking**: GoTrue's X provider uses only `confirmed_email` as the email and stores it as verified; an account without one gets no email at all (GoTrue `internal/api/provider/x.go`, per `/tmp/swc-auth/recon-rb.md` lines 158-162, read from master). An address typed into an X profile but not confirmed with X is therefore not linked to an existing member. That reading is from source, not from a live test: the owner check is in [owner-checklist.md](./owner-checklist.md) (item 15).

## Google Cloud Console

- **APIs and Services, Credentials, the Web OAuth client, Authorized redirect URIs**: exactly the Supabase callback,
  `https://<project-ref>.supabase.co/auth/v1/callback`. Never the site's own `/auth/callback`.
- **Authorized JavaScript origins**: none needed. The flow is a server redirect, not Google Identity Services.
- **OAuth consent screen, Publishing status**: *In production*. A project left in *Testing* only lets listed test
  users sign in. Keep only the default scopes (`openid`, `email`, `profile`).

## X Developer Portal

- **The app, User authentication settings**: OAuth 2.0 on, app type **Web App (confidential client)**.
- **Callback URI**: the same Supabase callback as above.
- **Website URL**: set.
- **Request email from users**: on. Without it, X returns no email, which is why **Allow users without an email**
  above matters.
- **Usage credits**: X bills API use, and Supabase calls the X profile endpoint on every X sign-in. A developer
  account with no credit makes X refuse the call, which shows up as an `unexpected_failure` provider error. Check the
  balance in the X console if X sign-in suddenly fails for everyone.

## Vercel

- `NEXT_PUBLIC_SITE_URL` must equal the host visitors really use, in production. Leave it **unset on previews and for
  local runs** (it is the production origin, so with it set Google and X return to production, where the host-only
  PKCE verifier cookie does not exist). The PKCE verifier cookie belongs to one host, so a callback that returns on a
  different host cannot finish the sign-in (the visitor sees "interrupted"). Redirect URLs in Supabase must match the same host.

## What a phone does

- **X needs the visitor logged in to x.com first.** X's authorize page reports a "page doesn't exist" 404 for a
  visitor who is not logged in to x.com in that browser, most often on a phone or in an in-app browser (X staff,
  2026-04: [thread 262920](https://devcommunity.x.com/t/oauth-2-0-authorization-endpoint-returning-page-doesnt-exist-for-all-apps/262920)).
  This is X's behaviour and the code cannot change it. When the visitor comes back from X without finishing, the
  keys show a one-line hint: log in to x.com in this browser, then tap X again.
- **"Something went wrong" after the X consent screen** on mobile was also being reported to X in 2026-10
  ([thread 277874](https://devcommunity.x.com/t/oauth-2-0-authorization-fails-after-consent-before-callback-app-id-33519619/277874)).
  No fix has been seen. Nothing on our side can influence it; the visitor lands back on `/login` with a message and a
  reference id.
- **Google 2-step "Google prompt".** If the Google account uses 2-step verification by phone prompt, Google delivers
  the approval to the Gmail, Google, YouTube or Photos app ([Google's explanation](https://support.google.com/accounts/answer/7026266)).
  The visitor is moved into that app mid-sign-in, and a phone with little memory may reload or drop the browser tab
  when they return. After a return that did not pass through our callback, the Google key shows a hint to finish the
  approval and tap Google again. The 5-minute sign-in state can also expire, which ends as *interrupted*.
- **Embedded browsers.** Google refuses sign-in inside an embedded browser
  ([policy](https://developers.google.com/identity/protocols/oauth2/policies#browsers)).

  | Where the page is open | What the page does |
  | --- | --- |
  | A known in-app browser (Instagram, Facebook, Messenger, Threads, TikTok, Snapchat, LinkedIn, X, Line, WeChat, Kakao, Pinterest, or a generic Android WebView or iOS web view) | Shows "Open this page in your browser" with steps, **Copy link**, on Android **Open in Chrome**, and **Show the keys anyway**. Email, text and wallet keys stay. |
  | Anything the detector does not recognise, or an empty user agent | Never blocked: the Google and X keys show. |
  | Gmail's own tab (a Chrome Custom Tab on Android, an embedded Safari view on iOS) | **Not detected.** It presents itself as a normal Chrome or Safari, so it cannot be told apart. The return hint is the only help. |

  Detection runs in the browser after the page loads. The server never blocks on the user agent, so a wrong guess can
  always be overridden with **Show the keys anyway**.

## Reading failures

Every failed Google or X sign-in ends on `/login?error=<code>&ref=<reference>&next=<path>`. The page shows a message
for the code, and its status line carries the reference.

| `error` code | Meaning | First thing to check |
| --- | --- | --- |
| `cancelled` | The visitor cancelled or denied the provider's screen. | Nothing: this is normal. |
| `interrupted_flow` | The verifier cookie or the Supabase flow state was lost or expired: an app switch, a slow approval, a different browser or host. | `NEXT_PUBLIC_SITE_URL` matches the visitor's host; Redirect URLs in Supabase. |
| `provider_error` | Google or X reported a failure, or Supabase did (`unexpected_failure`, `server_error`). | Supabase Auth logs; for X, the credit balance. |
| `email_needs_verification` | The provider returned an email that is not verified. | The visitor verifies it with the provider. |
| `signup_disabled` | New sign-ups are switched off in Supabase. | Authentication, Sign In / Providers, "Allow new users to sign up". |
| `callback_invalid` | The return link was missing its code or carried a malformed request. | Redirect URLs; a link opened by hand. |
| `not_configured` | The provider is off in Supabase, or Supabase environment variables are missing. | Providers page; Vercel environment variables. |
| `rate_limited` | Supabase or the provider is throttling. | Authentication, Rate Limits. |
| `unexpected` | Anything not recognised. | The log line for the `ref`. |

To trace one failure:

1. Take the `ref` from the visitor's `/login` URL (or the status line's `data-ref`).
2. In Vercel, search the function logs for that `ref`. Lines have `"scope":"auth"`, an `event` (`sign_in` for the
   start route, `callback` for the return), a `method`, an `outcome`, a `code`, a coarse `uaClass` such as
   `ios-safari` or `android-instagram`, and a status. They never contain a code, token, verifier or URL.
3. In the Supabase Dashboard, open **Logs, Auth logs**, filter on the `/callback` path and status 400 or above. The
   `error_code` field names the case.

## Device checks that remain

Nobody has run these on a phone. Fill in a row for each, recording the device, OS, browser, result and date.

| Check | Device | OS | Browser | Result | Date |
| --- | --- | --- | --- | --- | --- |
| Old Android, logged in to Gmail: tap Google with the Gmail app installed, with and without 2-step prompt, finish approval in the Gmail app | | | | | |
| Old iPhone, logged in to Gmail: the same | | | | | |
| Open the login link from inside Gmail and tap Google | | | | | |
| Instagram and Facebook in-app browsers: the notice shows; Copy link and Open in Chrome work; email, text and wallet stay usable | | | | | |
| X logged out of x.com in the phone browser (expect the X 404), then log in at x.com and retry | | | | | |
| Android with the X app installed: does the app take over the authorize link | | | | | |
| An X account with no confirmed email signs in and the account page shows its `@handle` | | | | | |
| JavaScript off or a very old browser: the keys still reach the provider | | | | | |
