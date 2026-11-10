# Codebase Map

Generated: 2026-11-10T12:24:11Z | Files: 500 | Described: 0/500
<!-- gsd:codebase-meta {"generatedAt":"2026-11-10T12:24:11Z","fingerprint":"be6ae46d2cc29bd9785f6081d5ecb9612814b87d","fileCount":500,"truncated":true} -->
Note: Truncated to first 500 files. Run with higher --max-files to include all.

### (root)/
- `.env.example`
- `.gitignore`
- `.vercelignore`
- `AGENTS.md`
- `AUTH-SETUP.md`
- `CLAUDE.md`
- `CONVEX-SETUP.md`
- `DASHBOARD-NOTE.md`
- `eslint.config.mjs`
- `GMAIL-SETUP.md`
- `MEETINGS-SETUP.md`
- `README.md`
- `SUPABASE-CONSOLIDATION.md`
- `SUPABASE-MCP.md`

### .github/workflows/
- `.github/workflows/ci.yml`

### app/
- `app/cyber.css`
- `app/globals.css`
- `app/home.css`
- `app/layout.tsx`
- `app/manifest.ts`
- `app/members.css`
- `app/not-found.tsx`
- `app/opengraph-image.tsx`
- `app/page.tsx`
- `app/robots.ts`
- `app/sitemap.test.ts`
- `app/sitemap.ts`

### app/about/
- `app/about/opengraph-image.tsx`
- `app/about/page.tsx`

### app/account/
- `app/account/page.tsx`

### app/api/account/newsletter/
- `app/api/account/newsletter/route.test.ts`
- `app/api/account/newsletter/route.ts`

### app/api/account/repo-access/
- `app/api/account/repo-access/route.test.ts`
- `app/api/account/repo-access/route.ts`

### app/api/auth/email-hook/
- `app/api/auth/email-hook/route.test.ts`
- `app/api/auth/email-hook/route.ts`

### app/api/auth/event/
- `app/api/auth/event/route.test.ts`
- `app/api/auth/event/route.ts`

### app/api/auth/recovery/
- `app/api/auth/recovery/route.test.ts`
- `app/api/auth/recovery/route.ts`

### app/api/auth/sms-hook/
- `app/api/auth/sms-hook/route.test.ts`
- `app/api/auth/sms-hook/route.ts`

### app/api/case-studies/[slug]/pdf/
- `app/api/case-studies/[slug]/pdf/route.ts`

### app/api/contact/
- `app/api/contact/route.test.ts`
- `app/api/contact/route.ts`

### app/api/gmail/inbound/
- `app/api/gmail/inbound/route.test.ts`
- `app/api/gmail/inbound/route.ts`

### app/api/meetings/
- `app/api/meetings/route.test.ts`
- `app/api/meetings/route.ts`

### app/api/meetings/genui/
- `app/api/meetings/genui/route.test.ts`
- `app/api/meetings/genui/route.ts`

### app/api/meetings/notify/
- `app/api/meetings/notify/route.test.ts`
- `app/api/meetings/notify/route.ts`

### app/api/meetings/slots/
- `app/api/meetings/slots/route.test.ts`
- `app/api/meetings/slots/route.ts`

### app/api/newsletter/
- `app/api/newsletter/route.test.ts`
- `app/api/newsletter/route.ts`

### app/api/newsletter/send/
- `app/api/newsletter/send/route.test.ts`
- `app/api/newsletter/send/route.ts`

### app/api/sms/inbound/
- `app/api/sms/inbound/route.test.ts`
- `app/api/sms/inbound/route.ts`

### app/api/tavus/tools/
- `app/api/tavus/tools/auth.test.ts`

### app/api/tavus/tools/build-plan/
- `app/api/tavus/tools/build-plan/route.test.ts`
- `app/api/tavus/tools/build-plan/route.ts`

### app/api/tavus/tools/capture-beat/
- `app/api/tavus/tools/capture-beat/route.test.ts`
- `app/api/tavus/tools/capture-beat/route.ts`

### app/api/tavus/tools/compare-shapes/
- `app/api/tavus/tools/compare-shapes/route.test.ts`
- `app/api/tavus/tools/compare-shapes/route.ts`

### app/api/tavus/tools/confirm-draft/
- `app/api/tavus/tools/confirm-draft/route.test.ts`
- `app/api/tavus/tools/confirm-draft/route.ts`

### app/api/tavus/tools/followup-preference/
- `app/api/tavus/tools/followup-preference/route.test.ts`
- `app/api/tavus/tools/followup-preference/route.ts`

### app/api/tavus/tools/note-split/
- `app/api/tavus/tools/note-split/route.test.ts`
- `app/api/tavus/tools/note-split/route.ts`

### app/api/tavus/tools/pace/
- `app/api/tavus/tools/pace/route.test.ts`
- `app/api/tavus/tools/pace/route.ts`

### app/api/tavus/tools/readback/
- `app/api/tavus/tools/readback/route.test.ts`
- `app/api/tavus/tools/readback/route.ts`

### app/api/tavus/tools/recall-hindsight/
- `app/api/tavus/tools/recall-hindsight/route.test.ts`
- `app/api/tavus/tools/recall-hindsight/route.ts`

### app/api/tavus/tools/screen-observed/
- `app/api/tavus/tools/screen-observed/route.test.ts`
- `app/api/tavus/tools/screen-observed/route.ts`

### app/api/tavus/tools/send-resource/
- `app/api/tavus/tools/send-resource/route.test.ts`
- `app/api/tavus/tools/send-resource/route.ts`

### app/api/tavus/tools/voice-followup/
- `app/api/tavus/tools/voice-followup/route.test.ts`
- `app/api/tavus/tools/voice-followup/route.ts`

### app/api/tavus/webhook/
- `app/api/tavus/webhook/route.test.ts`
- `app/api/tavus/webhook/route.ts`

### app/api/voice/outbound/
- `app/api/voice/outbound/route.test.ts`
- `app/api/voice/outbound/route.ts`

### app/api/voice/twiml/
- `app/api/voice/twiml/route.test.ts`
- `app/api/voice/twiml/route.ts`

### app/api/voice/xai/
- `app/api/voice/xai/fallback.test.ts`
- `app/api/voice/xai/route.test.ts`
- `app/api/voice/xai/route.ts`

### app/auth/callback/
- `app/auth/callback/route.test.ts`
- `app/auth/callback/route.ts`

### app/auth/confirm/
- `app/auth/confirm/route.test.ts`
- `app/auth/confirm/route.ts`

### app/auth/signout/
- `app/auth/signout/route.test.ts`
- `app/auth/signout/route.ts`

### app/auth/start/[provider]/
- `app/auth/start/[provider]/route.test.ts`
- `app/auth/start/[provider]/route.ts`

### app/blog/
- `app/blog/opengraph-image.tsx`
- `app/blog/page.tsx`

### app/blog/[slug]/
- `app/blog/[slug]/opengraph-image.tsx`
- `app/blog/[slug]/page.tsx`

### app/blog/rss.xml/
- `app/blog/rss.xml/route.test.ts`
- `app/blog/rss.xml/route.ts`

### app/book/
- `app/book/opengraph-image.tsx`
- `app/book/page.tsx`

### app/case-studies/
- `app/case-studies/case-studies.css`
- `app/case-studies/opengraph-image.tsx`
- `app/case-studies/page.tsx`

### app/case-studies/[slug]/
- `app/case-studies/[slug]/opengraph-image.tsx`
- `app/case-studies/[slug]/page.tsx`

### app/case-studies/rss.xml/
- `app/case-studies/rss.xml/route.test.ts`
- `app/case-studies/rss.xml/route.ts`

### app/contact/
- `app/contact/opengraph-image.tsx`
- `app/contact/page.tsx`

### app/deck/
- `app/deck/opengraph-image.tsx`
- `app/deck/page.tsx`

### app/docs/
- `app/docs/opengraph-image.tsx`
- `app/docs/page.tsx`

### app/guides/
- `app/guides/opengraph-image.tsx`
- `app/guides/page.tsx`

### app/guides/[slug]/
- `app/guides/[slug]/opengraph-image.tsx`
- `app/guides/[slug]/page.tsx`

### app/llms-full.txt/
- `app/llms-full.txt/route.test.ts`
- `app/llms-full.txt/route.ts`

### app/llms.txt/
- `app/llms.txt/route.test.ts`
- `app/llms.txt/route.ts`

### app/login/
- `app/login/error.tsx`
- `app/login/page.tsx`

### app/login-unavailable/
- `app/login-unavailable/route.test.ts`
- `app/login-unavailable/route.ts`

### app/md/[collection]/[slug]/
- `app/md/[collection]/[slug]/route.test.ts`
- `app/md/[collection]/[slug]/route.ts`

### app/meeting/[token]/
- `app/meeting/[token]/page.tsx`

### app/meeting/[token]/plan.pdf/
- `app/meeting/[token]/plan.pdf/route.test.ts`
- `app/meeting/[token]/plan.pdf/route.ts`

### app/meetings/[token]/
- `app/meetings/[token]/page.tsx`

### app/ming/kb/
- `app/ming/kb/route.test.ts`
- `app/ming/kb/route.ts`

### app/ming/kb/[slug]/
- `app/ming/kb/[slug]/route.ts`

### app/ming/presentations/[slug]/
- `app/ming/presentations/[slug]/route.test.ts`
- `app/ming/presentations/[slug]/route.ts`

### app/news/
- `app/news/news-pages.test.ts`
- `app/news/news.css`
- `app/news/opengraph-image.tsx`
- `app/news/page.tsx`

### app/news-sitemap.xml/
- `app/news-sitemap.xml/route.escaping.test.ts`
- `app/news-sitemap.xml/route.test.ts`
- `app/news-sitemap.xml/route.ts`

### app/news/[slug]/
- `app/news/[slug]/opengraph-image.tsx`
- `app/news/[slug]/page.tsx`

### app/news/rss.xml/
- `app/news/rss.xml/route.test.ts`
- `app/news/rss.xml/route.ts`

### app/newsletter/
- `app/newsletter/opengraph-image.tsx`
- `app/newsletter/page.tsx`

### app/newsletter/confirm/
- `app/newsletter/confirm/route.test.ts`
- `app/newsletter/confirm/route.ts`

### app/newsletter/unsubscribe/
- `app/newsletter/unsubscribe/route.test.ts`
- `app/newsletter/unsubscribe/route.ts`

### app/privacy/
- `app/privacy/opengraph-image.tsx`
- `app/privacy/page.tsx`

### app/products/
- `app/products/opengraph-image.tsx`
- `app/products/page.tsx`

### app/products/[slug]/
- `app/products/[slug]/opengraph-image.tsx`
- `app/products/[slug]/page.tsx`

### app/services/
- `app/services/opengraph-image.tsx`
- `app/services/page.tsx`

### app/services/[slug]/
- `app/services/[slug]/opengraph-image.tsx`
- `app/services/[slug]/page.tsx`

### app/terms/
- `app/terms/opengraph-image.tsx`
- `app/terms/page.tsx`

### app/tools/
- `app/tools/opengraph-image.tsx`
- `app/tools/page.tsx`

### app/tools/[slug]/
- `app/tools/[slug]/opengraph-image.tsx`
- `app/tools/[slug]/page.tsx`

### components/
- *(27 files: 27 .tsx)*

### components/account/
- `components/account/MemberStudio.tsx`
- `components/account/SignOutForm.tsx`

### components/auth/
- `components/auth/auth.css`
- `components/auth/AuthKeys.tsx`
- `components/auth/AuthStatus.tsx`
- `components/auth/EmailPanel.tsx`
- `components/auth/RecoveryPanel.tsx`
- `components/auth/SignIn.tsx`

### components/auth/oauth/
- `components/auth/oauth/InAppBrowserNotice.tsx`
- `components/auth/oauth/oauth.css`

### components/auth/phone/
- `components/auth/phone/OtpField.tsx`
- `components/auth/phone/phone.css`
- `components/auth/phone/PhonePanel.tsx`
- `components/auth/phone/TurnstileWidget.tsx`

### components/auth/wallet/
- `components/auth/wallet/wallet.css`
- `components/auth/wallet/WalletList.tsx`
- `components/auth/wallet/WalletPanel.tsx`
- `components/auth/wallet/WalletPicker.tsx`
- `components/auth/wallet/WalletRelay.tsx`

### components/booking/
- `components/booking/BookingFlow.tsx`

### components/draft/
- `components/draft/BuildPlanBoard.tsx`
- `components/draft/CallAgenda.tsx`
- `components/draft/CallVisuals.tsx`
- `components/draft/CallWhiteboard.tsx`
- `components/draft/ExampleBuildPlans.tsx`
- `components/draft/glass.ts`
- `components/draft/LiveCompanionDraft.tsx`
- `components/draft/MingRoom.tsx`
- `components/draft/OrbitPanels.tsx`
- `components/draft/RefreshDraft.tsx`

### components/news/
- `components/news/NewsCard.tsx`
- `components/news/NewsPhoto.tsx`
- `components/news/XPostCard.tsx`

### components/seo/
- `components/seo/Breadcrumbs.tsx`
- `components/seo/RelatedLinks.tsx`
- `components/seo/seo.css`

### config/
- `config/login-entry.ts`

### content/blog/
- `content/blog/bots-vs-agents.md`
- `content/blog/cowork-applications.md`
- `content/blog/introducing-spectrum-web-co.md`
- `content/blog/typesafe-jev-decision-model.md`
- `content/blog/what-is-a-dapp.md`

### content/case-studies/
- `content/case-studies/autonogrammer.md`
- `content/case-studies/faceless-desk.md`
- `content/case-studies/hypergrok-trading-desk.md`
- `content/case-studies/ompos.md`
- `content/case-studies/openflow.md`
- `content/case-studies/programming-desk.md`
- `content/case-studies/pumpgrok.md`
- `content/case-studies/purple-team.md`
- `content/case-studies/recruitment-desk.md`

### content/guides/
- `content/guides/ai-hosted-intro-call.md`
- `content/guides/scoping-a-monthly-build.md`

### content/news/
- *(57 files: 57 .md)*

### convex/
- `convex/crons.ts`
- `convex/draft.test.ts`
- `convex/draft.ts`
- `convex/inbound.test.ts`
- `convex/inbound.ts`
- `convex/intake.test.ts`
- `convex/intake.ts`
- `convex/meetings.test.ts`
- `convex/meetings.ts`
- `convex/memory.test.ts`
- `convex/memory.ts`
- `convex/outbound.test.ts`
- `convex/room.ts`
- `convex/schema.ts`
- `convex/sms.test.ts`
- `convex/sms.ts`
- `convex/tsconfig.json`
- `convex/voice.test.ts`
- `convex/voice.ts`

### convex/lib/
- `convex/lib/conversation.ts`
- `convex/lib/draft.test.ts`
- `convex/lib/draft.ts`
- `convex/lib/fn.ts`
- `convex/lib/guard.test.ts`
- `convex/lib/guard.ts`
- `convex/lib/hindsight.test.ts`
- `convex/lib/hindsight.ts`
- `convex/lib/keys.ts`
- `convex/lib/outbound.ts`
- `convex/lib/recap.test.ts`
- `convex/lib/recap.ts`
- `convex/lib/room.test.ts`
- `convex/lib/room.ts`
- `convex/lib/site.ts`
- `convex/lib/sms.ts`
- `convex/lib/tavus.test.ts`
- `convex/lib/tavus.ts`

### docs/auth/
- `docs/auth/architecture.md`
- `docs/auth/bundle-size.md`
- `docs/auth/convex.md`
- `docs/auth/mobile-troubleshooting.md`
- `docs/auth/oauth.md`
- `docs/auth/owner-checklist.md`
- `docs/auth/README.md`
- `docs/auth/sms-decision.md`
- `docs/auth/sms.md`
- `docs/auth/wallets.md`

### docs/blocked-items/
- `docs/blocked-items/RESOLUTION_LOG.md`

### docs/case-studies/
- `docs/case-studies/ledger-autonogrammer.md`
- `docs/case-studies/ledger-business-automation-suites.md`
- `docs/case-studies/ledger-ompos.md`
- `docs/case-studies/ledger-purple-team.md`
- `docs/case-studies/open-confirmations.md`

### docs/case-studies/evidence/
- `docs/case-studies/evidence/ompos.md`
- `docs/case-studies/evidence/programming-desk.md`
- `docs/case-studies/evidence/recruitment-swarm.md`

### docs/case-studies/seo/
- `docs/case-studies/seo/metadata-sheet.csv`
- `docs/case-studies/seo/schema-autonogrammer.jsonld`
- `docs/case-studies/seo/schema-faceless-desk.jsonld`
- `docs/case-studies/seo/schema-hypergrok-trading-desk.jsonld`
- `docs/case-studies/seo/schema-ompos.jsonld`
- `docs/case-studies/seo/schema-organization.jsonld`
- `docs/case-studies/seo/schema-programming-desk.jsonld`
- `docs/case-studies/seo/schema-pumpgrok.jsonld`
- `docs/case-studies/seo/schema-purple-team.jsonld`
- `docs/case-studies/seo/schema-recruitment-desk.jsonld`

### docs/login-entry/
- `docs/login-entry/RUNBOOK.md`

### docs/ming/
- *(38 files: 38 .md)*

### docs/ming/presentations/
- `docs/ming/presentations/agent-substrate.pdf`
- `docs/ming/presentations/agent-swarm.pdf`
- `docs/ming/presentations/consented-voice.pdf`
- `docs/ming/presentations/convex-and-supabase.pdf`
- `docs/ming/presentations/how-we-build.pdf`
- `docs/ming/presentations/member-dashboard.pdf`
- `docs/ming/presentations/ming.pdf`
- `docs/ming/presentations/omega-prime.pdf`
- `docs/ming/presentations/purple-team.pdf`
- `docs/ming/presentations/rag-assistant.pdf`
- `docs/ming/presentations/video-intake.pdf`

### e2e/
- `e2e/auth-degraded.spec.ts`
- `e2e/auth-extensions.spec.ts`
- `e2e/auth-oauth.spec.ts`
- `e2e/auth-phone.spec.ts`
- `e2e/auth-sweep.spec.ts`
- `e2e/auth-wallet.spec.ts`
- `e2e/booking-conflict.spec.ts`
- `e2e/case-study-layout.spec.ts`
- `e2e/case-study-stage.spec.ts`
- `e2e/hero-clearance.spec.ts`
- `e2e/hero-cue.spec.ts`
- `e2e/login.spec.ts`
- `e2e/mobile-fit.spec.ts`
- `e2e/motion-recovery.spec.ts`
- `e2e/stage.spec.ts`

### e2e/fixtures/news/
- `e2e/fixtures/news/e2e-lead-story.md`
- `e2e/fixtures/news/e2e-second-story.md`

### e2e/support/
- `e2e/support/build.mjs`
- `e2e/support/env.mjs`
- `e2e/support/fake-supabase.mjs`
- `e2e/support/login.ts`
- `e2e/support/stage.ts`

### emails/
- `emails/AccountWelcome.tsx`
- `emails/ContactNotification.tsx`
- `emails/ContactReceived.tsx`
- `emails/index.ts`
- `emails/MeetingCardLink.tsx`
- `emails/MeetingConfirmed.tsx`
- `emails/MeetingInvite.tsx`
- `emails/MeetingNotification.tsx`
- `emails/MeetingRecap.tsx`
- `emails/MeetingResource.tsx`
- `emails/NewsletterConfirm.tsx`
- `emails/NewsletterIssue.tsx`
- `emails/NewsletterWelcome.tsx`
- `emails/RepoAccessReceived.tsx`
- `emails/RepoAccessRequested.tsx`
- `emails/theme.ts`

### emails/auth/
- `emails/auth/ChangeEmail.tsx`
- `emails/auth/ConfirmSignup.tsx`
- `emails/auth/Invite.tsx`
- `emails/auth/MagicLink.tsx`
- `emails/auth/PasswordReset.tsx`
- `emails/auth/SecurityNotice.tsx`
- `emails/auth/VerificationCode.tsx`

### emails/components/
- `emails/components/MeetingAgenda.tsx`
- `emails/components/Shell.tsx`
- `emails/components/ui.tsx`

### lib/
- `lib/article-seo.ts`
- `lib/auth-email.test.ts`
- `lib/auth-email.ts`

### lib/auth/core/
- `lib/auth/core/body.test.ts`
- `lib/auth/core/body.ts`
- `lib/auth/core/catalog.ts`
- `lib/auth/core/environment.test.ts`
- `lib/auth/core/environment.ts`
- `lib/auth/core/errors.test.ts`
- `lib/auth/core/errors.ts`
- `lib/auth/core/flow.test.ts`
- `lib/auth/core/flow.ts`
- `lib/auth/core/log.test.ts`
- `lib/auth/core/log.ts`
- `lib/auth/core/login-failure.ts`
- `lib/auth/core/messages.ts`
- `lib/auth/core/methods.test.ts`
- `lib/auth/core/methods.ts`
- `lib/auth/core/pending.test.ts`
