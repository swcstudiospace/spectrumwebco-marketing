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

# after: the working tree (rsync without node_modules, .next, .git and .env*)
cd /tmp/swc-57b && CONVEX_DEPLOY_KEY="" npm run build && npx next start -p 3550
node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3550 --route /login --label after-2f6cd82+worktree \
  --forbid "reown,appkit,w3m_,wc@2,@walletconnect,walletconnect.org,walletconnect.com" --out /tmp/swc-57-bundle-after.json

node scripts/auth-bundle-size.mjs --compare /tmp/swc-57-bundle-before.json /tmp/swc-57-bundle-after.json
```

Same machine (a shared Linux host under heavy load; byte counts do not depend on load), Node v24.18.0, Next 16.3.6 (Turbopack).

- **Before:** origin/main `914669a` (the merged 3D work, before any of the sign-in changes).
- **After:** branch `feat/auth-mobile-login` at `2f6cd82` plus the uncommitted working tree of the same day (the wallet relay work and the phase 57 screen wiring). Re-measure from the committed tree when the branch is final.

## Result

| | scripts | gzip | raw | HTML gzip |
|---|---:|---:|---:|---:|
| before (`914669a`) | 11 | 267,242 B (261.0 KiB) | 909,035 B (887.7 KiB) | 63,420 B |
| after | 13 | 333,087 B (325.3 KiB) | 1,180,450 B (1,152.8 KiB) | 67,555 B |
| change | +2 | +65,845 B (+64.3 KiB, +24.6%) | +271,415 B (+265.1 KiB) | +4,135 B |

Chunk names are content hashes and differ between builds, so only totals and chunk identity by size are comparable.

### Per file, after (top ten by gzip)

| gzip | raw | file | what it is |
|---:|---:|---|---|
| 119,496 | 488,930 | `00eh-kc9nkrak.js` | Supabase auth client, the shared auth error and message tables (core plus the three lanes), `zod` (`$ZodType`) |
| 71,470 | 229,156 | `1egb1spimjjlr.js` | React and Next runtime (same size as before) |
| 43,874 | 161,257 | `3xcrwef6_9f6-.js` | unchanged |
| 39,520 | 112,594 | `0cz1d0mv5g_q7.js` | unchanged |
| 16,129 | 50,413 | `253gd6_1mpp34.js` | new: the sign-in screen (keys, panels, status, support details, phone panel, flow state) |
| 14,053 | 45,610 | `2sn3aaojgswe4.js` | was 13,925 gzip |
| 9,296 | 27,611 | `1fny3oyvhqrnj.js` | unchanged |
| 8,810 | 33,395 | `0eo1cde-rr3bs.js` | unchanged |
| 4,302 | 10,946 | `turbopack-1whdml0uo6uu3.js` | runtime |
| 3,653 | 14,377 | `3fntmmi971322.js` | unchanged |

### Forbidden libraries

`--forbid` over the 13 first-load scripts, by their URLs and their contents: `reown`, `appkit`, `w3m_`, `wc@2`, `@walletconnect`, `walletconnect.org` and `walletconnect.com` are all absent. The wallet relay (Reown AppKit) is not in the first load.

A bare `walletconnect` is not a usable check: it appears once in the first-load set as user-facing copy, the line "Connects through WalletConnect, a third-party service." (`relayCopy`, exported from `lib/auth/wallet/messages.ts`, the same module whose error messages `lib/auth/core/errors.ts` imports, so the bundler keeps it in the first load). That string is text, not the library, and the markers above are the library's own constants.

### Loaded on demand (not in the first load)

Chunks outside the first-load set, classified by the strings they contain (the build does not name them). They download only after a tap on the wallet key, and the relay ones only after "Other wallets":

| gzip | raw | contains |
|---:|---:|---|
| 155,684 | 521,393 | wallet picker and AppKit |
| 44,229 | 154,999 | wallet picker and AppKit |
| 35,837 | 175,720 | AppKit |
| 27,201 | 112,908 | AppKit |
| 22,264 | 84,983 | AppKit |
| 12,298 | 37,574 | wallet picker, Wallet Standard and AppKit |
| 2,442 | 6,343 | AppKit |

The Cloudflare Turnstile widget is not a chunk: `components/auth/phone/TurnstileWidget.tsx` adds Cloudflare's own script at run time, and only when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set.

## Why the first load grew

The first load grew by 64.3 KiB gzip. Measured: the chunk that holds the Supabase client grew by 49,374 B gzip (70,122 to 119,496) and a new 16,129 B chunk holds the sign-in screen; everything else is unchanged to within a few hundred bytes. The picker that used to be in the first load (the old sign-in carried the EIP-6963 code, `announceProvider`) is now lazy and is no longer in the first-load set.

Attribution, from standalone esbuild bundles of single modules (an estimate, not a number from the Next build): `lib/auth/core/pending.ts` pulls in `zod/mini` and alone bundles to about 9.4 KiB gzip; the core error and message tables, which compose the OAuth, wallet and text-sign-in message tables and the site copy, bundle to about 29.8 KiB gzip. Both are imported by components on the login page, so they ship in the first load. The remainder is the lane UI code in the new screen chunk. `zod` appears in the first load only since the upgrade (`$ZodType` was absent before).

Not done: no size reduction was attempted. Replacing `zod/mini` in `pending.ts` with a hand-written check is the obvious saving (about 9 KiB gzip by the estimate above) and is a change to the frozen core contract, so it is left for the orchestrator.
