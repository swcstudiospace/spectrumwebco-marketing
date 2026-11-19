# Login route JavaScript: before and after the mobile sign-in upgrade

What a phone downloads, as script, to open `/login`. Measured on 2026-10-28 with `scripts/auth-bundle-size.mjs`.

## Method

Next 16 no longer prints a "First Load JS" column (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`, the line that removes the `size` and `First Load JS` columns), so `next build` output cannot be compared. The script instead asks a running `next start` for `/login` with a mobile user agent, collects every `<script src>` and every `<link rel="preload|modulepreload" as="script">` in the HTML, downloads each same-origin file uncompressed and reports raw bytes and `gzip -9` bytes. Inline `self.__next_f` payload scripts are not counted (they are part of the HTML, whose gzip size is recorded separately). Lazy chunks do not appear in a page's HTML, so they are not first load by design.

Both builds are keyless: no `.env*` file in the snapshot, `CONVEX_DEPLOY_KEY=""`, no Supabase variables. A keyless build renders `/login` with every key inert, but the sign-in code is a static import of the page, so the downloaded script is the same as a configured build's. The `walletconnect` and Reown checks look at the served files themselves, not the build output.

Commands (both from a private copy of the tree, one build at a time, `nice -n 10`):

```bash
# before: the committed origin/main
git archive 914669a | tar -x -C /tmp/swc-57base && cp -al node_modules /tmp/swc-57base/node_modules
cd /tmp/swc-57base && CONVEX_DEPLOY_KEY="" npx next build && npx next start -p 3550
node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3550 --route /login --label before-914669a --out /tmp/swc-57-bundle-before.json

# after: the working tree (rsync without node_modules, .next, .git and .env*, then cp -al node_modules)
cd /tmp/swc-perf && CONVEX_DEPLOY_KEY="" npx next build && npx next start --port 3560
node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3560 --route /login --label after-perf \
  --forbid "w3m-modal,w3m_,wc@2,walletconnect.org,walletconnect.com,eip155:1" --out /tmp/swc-perf-after.json

node scripts/auth-bundle-size.mjs --compare /tmp/swc-57-bundle-before.json /tmp/swc-perf-after.json
```

The `--forbid` list holds markers of the library's own code and constants only. The words `reown`, `appkit` and `walletconnect` are not in it because, at the before measurement, the relay disclosure and licence links (`relayCopy` and `licences` in `lib/auth/wallet/messages.ts`) were first-load text and would have failed the check without the library being there (see "Forbidden libraries"). AWL-07 moved them into the lazy catalog, and the list was not extended.

Same machine (a shared Linux host under heavy load; byte counts do not depend on load), Node v24.18.0, Next 16.3.6 (Turbopack).

- **Before:** origin/main `914669a` (the merged 3D work, before any of the sign-in changes).
- **After:** branch `feat/auth-mobile-login` at `da4e80c` plus the uncommitted working tree of the same day: the Supabase client and the pending-flow validator made lighter (see "What was done"). Re-measure from the committed tree when the branch is final.
- **Before the size work** (the same branch at `2f6cd82`, measured earlier the same day): 13 scripts, 333,087 B gzip. Kept below as the starting point.

## Result

| | scripts | gzip | raw | HTML gzip |
|---|---:|---:|---:|---:|
| before (`914669a`) | 11 | 267,242 B (261.0 KiB) | 909,035 B (887.7 KiB) | 63,420 B |
| branch before the size work (`2f6cd82`) | 13 | 333,087 B (325.3 KiB) | 1,180,450 B (1,152.8 KiB) | 67,555 B |
| after the size work | 12 | 211,594 B (206.6 KiB) | 684,877 B (668.8 KiB) | 67,566 B |
| change against `914669a` | +1 | -55,648 B (-54.3 KiB, -20.8%) | -224,158 B (-218.9 KiB) | +4,146 B |
| re-measured at `ea6cda0` (2026-11-18, keyless build, same script and `--forbid` list) | 13 | 232,534 B (227.1 KiB) | 753,896 B (736.2 KiB) | 70,803 B |

The goal was the `914669a` figure plus 5 % (at most 280,600 B). The 2026-11-18 re-measure at `ea6cda0` (after the text and wallet member write, `POST /auth/member`) is within it by 48,066 B, and none of the `--forbid` markers is in its first-load scripts (`/tmp/swc-57-ea6cda0.json`, label `after-ea6cda0`). At the size work the first load was 20.8 % smaller than `914669a`, because the Supabase client, which `914669a`'s old sign-in also carried in its first load, now loads on demand. Chunk names are content hashes and differ between builds, so only totals and chunk identity by size are comparable.

### What was done

Both levers went into one build (a build takes a quarter of an hour on this host), so the gain per lever is not two separate Next measurements:

1. **Supabase browser client loaded on demand.** `components/auth/EmailPanel.tsx` and `components/auth/phone/PhonePanel.tsx` no longer import `lib/supabase/browser`; they `await loadBrowserSupabase()` (`lib/supabase/load-browser.ts`, a memoised dynamic import that forgets a failed chunk fetch) when a form is submitted, inside the same `try` as before, so a chunk that fails to load maps to `network`, `offline` or `unexpected` through the existing error tables. Opening either panel calls `preloadBrowserSupabase()`, which fetches the chunk (without constructing a client) so it is normally cached before the first tap. The wallet picker and relay import the client statically, but they are already outside the first load. Measured: the chunk that held the client was 119,496 B gzip and is gone from the first load; the client now sits in one on-demand chunk of 60,371 B gzip (235,827 B raw). The first load contains none of `GoTrueClient`, `createBrowserClient`, `@supabase` or `$ZodType` (checked with `--forbid`; the only hit is the method name `signInWithOtp` in the screen chunk, which is the call site).
2. **`zod/mini` replaced in `lib/auth/core/pending.ts`** by a hand-written validator of the same strictness (schema version, flow id shape, method, phase, safe-integer times with the ten-minute TTL, `returnTo` equal to `safeReturnPath`, `data` limited to `chain`, `wallet`, `step`, `provider` and `attempt` with boolean, integer 0 to 1000 or short lowercase word values, unknown keys rejected, an invalid record removed). It builds a fresh record, so a caller cannot change what was validated. Standalone esbuild bundle of the module: 8,477 B gzip before, 1,467 B after (about 7.0 KB saved; an estimate, as the build measured both levers together). Zod stays on the server (`app/api/auth/event/route.ts`).
3. Not needed: loading the panels with `next/dynamic`.

### Per file, after (the whole first load)

| gzip | raw | file | what it is |
|---:|---:|---|---|
| 71,470 | 229,156 | `1egb1spimjjlr.js` | React and Next runtime (same size as before) |
| 43,874 | 161,257 | `3xcrwef6_9f6-.js` | unchanged |
| 39,520 | 112,594 | `0cz1d0mv5g_q7.js` | unchanged |
| 14,091 | 43,605 | `0pdrbqlnob_qi.js` | the sign-in screen (keys, panels, status, support details, phone panel, flow state); was 16,129 B |
| 14,053 | 45,610 | `2sn3aaojgswe4.js` | was 13,925 gzip |
| 9,296 | 27,611 | `1fny3oyvhqrnj.js` | unchanged |
| 8,810 | 33,395 | `0eo1cde-rr3bs.js` | unchanged |
| 4,302 | 10,946 | `turbopack-1whdml0uo6uu3.js` | runtime |
| 3,653 | 14,377 | `3fntmmi971322.js` | unchanged |
| 1,969 | 5,364 | `310vm2bl3xxpt.js` | small |
| 302 + 254 | 549 + 413 | two tiny files | |

### Forbidden libraries

`--forbid` over the 12 first-load scripts, by their URLs and their contents: `w3m_`, `wc@2`, `@walletconnect`, `walletconnect.org`, `walletconnect.com` and `@reown` are absent. The wallet relay (Reown AppKit) is not in the first load.

At the `6f96b72` build (13 first-load scripts, 214,573 B gzip, measured 2026-11-04), none of the first-load scripts contained `reown`, `appkit`, `walletconnect`, `Reown AppKit`, `Connects through WalletConnect` or `licenses/`, so those bare words were not a usable check at that build; a later build has to be searched again before the same is said of it. Before AWL-07, the wallet messages module (`lib/auth/wallet/messages.ts`, whose error messages `lib/auth/core/errors.ts` imported, so the bundler kept it in the first load) carried the relay disclosure: "Connects through WalletConnect, a third-party service." (`relayCopy`) and the licence links (`licences`: the labels "Reown AppKit" and "WalletConnect" and their `/licenses/*.md` paths). AWL-07 moved that module into the lazy catalog. Use the library's own constants listed above as the check.

### Loaded on demand (not in the first load)

Chunks outside the first-load set, classified by the strings they contain (the build does not name them). The Supabase chunk downloads when the email or text panel opens (or on the first submit if the preload has not finished) and when the wallet picker loads; the picker chunks only after a tap on the wallet key, and the relay ones only after "Other wallets":

| gzip | raw | contains |
|---:|---:|---|
| 154,006 | 521,393 | wallet picker and AppKit |
| 60,371 | 235,827 | Supabase auth client |
| 43,922 | 154,999 | wallet picker and AppKit |
| 35,719 | 175,720 | AppKit |
| 27,111 | 112,908 | AppKit |

More AppKit chunks of 2 to 22 KB gzip follow; they are unchanged by this work.

The Cloudflare Turnstile widget is not a chunk: `components/auth/phone/TurnstileWidget.tsx` adds Cloudflare's own script at run time, and only when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set.

## Why the first load had grown

At `2f6cd82` the first load was 64.3 KiB gzip larger than `914669a`. Measured: the chunk that holds the Supabase client grew by 49,374 B gzip (70,122 to 119,496) and a new 16,129 B chunk held the sign-in screen. Part of the growth inside the client chunk was `zod/mini` through `lib/auth/core/pending.ts` (`$ZodType` was absent before the upgrade). Zod is no longer on the client at all, and the client itself is no longer in the first load.

## Smoke check of the lazy client

A configured (fake Supabase) build of the same tree passed `e2e/auth-sweep.spec.ts` "email: a rate limit lands on the panel with its support details, and a retry succeeds" at desktop and 390 px, and at 320 px when run on its own (its first attempt at 320 px timed out waiting for the panel on the loaded host). `e2e/auth-phone.spec.ts` passed 13 of 14; the one failure was a tap on the text key blocked by the stage's `.veil` overlay before the panel opened, so before any Supabase call. This confirms the on-demand client sends the code request, verifies a code and recovers after a rate limit. It does not measure anything on a real phone.

## Re-measured at a0e7a01 (2026-10-31)

The branch named in the "After" note above is no longer the head. The current baseline is branch `feat/autonomous-quality-closeout` at `a0e7a01`, measured on the production build of the same tree with the pinned Node v24.22.2 and Next 16.4.3. No delta is computed against the Next 16.3.6 rows above, because the framework version differs and the difference would count framework bytes as sign-in cost.

- Route `/login`: 13 scripts, 214,966 B gzip (209.9 KiB), 691,929 B raw (675.7 KiB), HTML 68,485 B gzip.
- Forbidden markers from the list above (`w3m-modal`, `w3m_`, `wc@2`, `walletconnect.org`, `walletconnect.com`, `eip155:1`) are absent from the first load.
- Command: `node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3562 --route /login --label "a0e7a01 login" --forbid "w3m-modal,w3m_,wc@2,walletconnect.org,walletconnect.com,eip155:1" --out <file>`, run against `next start` on that build.

## Re-measured at 1b393b5 (2026-11-11)

Keyless production build of the committed tree `1b393b5` (`git archive HEAD`, no `.env*`, `CONVEX_DEPLOY_KEY=""`), Node v24.22.1 with bundled Undici 7.30.1, Next 16.4.3 (Turbopack), served by `next start -p 3560`.

- Route `/login`: 13 scripts, 214,410 B gzip (209.4 KiB), 689,666 B raw (673.5 KiB), HTML 69,852 B gzip.
- Budget: 280,600 B gzip (the goal in "Method"). Within budget by 66,190 B.
- Command: `node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3560 --route /login --label head-1b393b5 --out <file>`.


## AWL-07 measurement at 20be3f9 (before)

Keyless production build (`env -u CONVEX_DEPLOY_KEY node scripts/build.mjs`, which runs `next build` alone when the key is unset) of `20be3f9` in the lane worktree, served by `next start -p 3591`, Node v24.22.1, Next 16.4.3.

- Route `/login`: 13 scripts, 215,038 B gzip (210.0 KiB), 692,137 B raw (675.9 KiB), HTML 68,554 B gzip.
- Command: `node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3591 --route /login --label "20be3f9 login (before)" --out <file>`.
- Wallet markers in the first-load scripts, found by searching each first-load file under `.next/static/chunks`: `2k36n76gf6fhq.js` holds the wallet code table (`providerErrorCodes`, `supabaseCodes`), the wallet message texts (`no_wallet_detected:{` and the others) and the wallet copy object (`listOpen`, `lost`, `signInAs`). `3s_bctx7pt-cx.js` holds the `walletLinks` line. `0-ibdyn0uvjlt.js` holds the literal "Opening your wallet options…" from `WalletPanel.tsx`.
- The initial HTML also inlines wallet stylesheet rules (`.wallet-overlay`, `.wallet-sheet`) through `WalletList.tsx`'s `wallet.css` import. This is CSS, not JavaScript.
- Route `/login` after the AWL-07 change (measured at commit `c2876b5` on `lane/awl-07-wallet-lazy`; `b84a355` on this branch has the same code), the same build and command with `--base http://127.0.0.1:3592 --label "awl07 login (after)"`: 13 scripts, 214,420 B gzip (209.4 KiB), 689,546 B raw (673.4 KiB), HTML 68,557 B gzip. Against before: −618 B gzip, −2,591 B raw.
- First-load files that changed (gzip B, before to after): `2k36n76gf6fhq.js`, the errors module with the wallet table and messages, 5,760 to gone; its non-wallet part is `176v7rsfmbze8.js` at 4,973. `0-ibdyn0uvjlt.js`, the WalletPanel shell, 9,916 to `2w3ugiym6-gd9.js` at 10,085 (+169, the lazy failure calls). The other eleven files are unchanged.
- No wallet code name (`no_wallet_detected` to `web3_unsupported_chain`), no wallet message text, and no `providerErrorCodes`, `supabaseCodes`, `walletMessages` or `relayCopy` in any of the 13 first-load files. Checked by searching each file under `.next/static/chunks`. The same search finds these markers in the lazy chunks `0e9ol-s2rps2w.js`, `16p4va-jdowxn.js` and `2gg4icrjn7537.js`, so the search is live.
- Still in the first load, copy rather than codes or tables, outside this lane's list: `3s_bctx7pt-cx.js` holds `walletLinks` ("No wallet here? Open this page in a wallet app", from `lib/content`); `2w3ugiym6-gd9.js` holds the panel loading literal "Opening your wallet options…" (`WalletPanel.tsx`). The inline wallet stylesheet in the HTML is unchanged.
- SSR parity for the 73 `/login?error=` cases (35 codes with and without `ref`, plus empty, no error, an invalid `ref`, and `callback`, `confirm`, `toString`, `bogus-code`): the visible HTML is identical before and after in all 73. After masking chunk names, the build id and the random ref (a failure with no URL `ref` gets a random one), 50 cases are byte-identical. The other 23 are the 11 wallet codes (with and without `ref`) and the invalid-`ref` case. Their inline flight payload now carries the same message text as the failure's `message`, so the document is 175 B longer for `wallet_locked`.

