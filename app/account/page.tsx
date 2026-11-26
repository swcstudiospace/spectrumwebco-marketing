import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GuideCard } from "@/components/GuideCard";
import { MemberStudio } from "@/components/account/MemberStudio";
import { SignOutForm } from "@/components/account/SignOutForm";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { account } from "@/lib/content";
import { getGuides } from "@/lib/guides";
import { ensureMember, identityLabel } from "@/lib/members";
import { lookup } from "@/lib/newsletter";
import { isDark } from "@/lib/rigs/states";
import { dbReady } from "@/lib/supabase/rpc";
import { serverSupabase } from "@/lib/supabase/server";
import { supabaseReady } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: account.title,
  robots: { index: false, follow: false },
};

const labels = [
  { key: "console", text: "Member console" },
  { key: "studio", text: "SI & Web3 Studio" },
  { key: "guides", text: "Guides" },
  { key: "repos", text: "Private repos" },
  { key: "newsletter", text: "Newsletter" },
  { key: "session", text: "Session" },
];

type RepoRequest = { id: string; github_username: string; status: "pending" | "granted" | "declined"; created_at: string };

export default async function AccountPage() {
  if (!supabaseReady) redirect("/login");
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) redirect("/login?next=/account");
  await ensureMember(supabase, user);

  const [{ data: profile, error: profileError }, { data: requests, error: requestsError }] = await Promise.all([
    supabase.from("site_profiles").select("github_username").eq("id", user.id).maybeSingle(),
    supabase.from("site_repo_requests").select("id, github_username, status, created_at").order("created_at", { ascending: false }).limit(8),
  ]);
  if (profileError) console.error("account profile lookup failed", { hop: "supabase", reason: profileError.code });
  if (requestsError) console.error("account request history lookup failed", { hop: "supabase", reason: requestsError.code });

  let newsletter: string = "unavailable";
  if (user.email && dbReady()) {
    try {
      newsletter = (await lookup(user.email)).status;
    } catch (error) {
      console.error("account newsletter lookup failed", { hop: "newsletter-lookup", reason: error instanceof Error ? error.name : "unknown" });
      newsletter = "unavailable";
    }
  }
  const subscribed = newsletter === "confirmed" || newsletter === "pending";
  const guides = getGuides();
  const history = (requests ?? []) as RepoRequest[];

  return (
    <SpinePage rig="console" mode="Member console" labels={labels} label={account.title}>
      <IntroChapter scene="hero" chapter={account.eyebrow} eyebrow={account.eyebrow} title={account.title}>
        <p className="lede" data-hero-item>
          {account.signedInAs} <strong>{identityLabel(user)}</strong>
        </p>
      </IntroChapter>

      <Chapter scene="studio" id="studio" chapter={account.studio.eyebrow} wide dark={isDark("console", "studio")}>
        <p className="eyebrow" data-reveal>
          {account.studio.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {account.studio.title}
        </h2>
        <p className="body-copy" data-reveal>
          {account.studio.body}
        </p>
        <div data-reveal>
          <MemberStudio />
        </div>
      </Chapter>

      <Chapter scene="guides" id="guides" chapter={account.guides.eyebrow} wide dark={isDark("console", "guides")}>
        <p className="eyebrow" data-reveal>
          {account.guides.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {account.guides.title}
        </h2>
        <p className="body-copy" data-reveal>
          {account.guides.body}
        </p>
        <div className="post-list">
          {guides.map((g) => (
            <GuideCard key={g.slug} guide={g} unlocked compact />
          ))}
        </div>
      </Chapter>

      <Chapter scene="repos" id="repos" chapter={account.repos.eyebrow} wide dark={isDark("console", "repos")}>
        <p className="eyebrow" data-reveal>
          {account.repos.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {account.repos.title}
        </h2>
        <p className="body-copy" data-reveal>
          {account.repos.body}
        </p>
        {profileError ? (
          <p className="body-copy" role="status" data-reveal>
            {account.repos.profileFailed}
          </p>
        ) : null}
        <form className="form form--card" action="/api/account/repo-access" method="post" data-ajax-form data-sending-text="Sending…" data-failed-text={account.repos.failed} data-reveal>
          <label className="field" htmlFor="repo-github">
            <span className="field__label">{account.repos.username}</span>
            <input id="repo-github" className="field__input" type="text" name="github" required maxLength={40} defaultValue={profile?.github_username ?? ""} autoComplete="username" placeholder="octocat" />
          </label>
          <label className="field" htmlFor="repo-note">
            <span className="field__label">{account.repos.note}</span>
            <textarea id="repo-note" className="field__input field__textarea field__textarea--short" name="note" rows={3} maxLength={1000} />
          </label>
          <div className="form__foot">
            <button type="submit" className="btn btn--primary">
              <span className="btn__label">{account.repos.submit}</span>
            </button>
            <p className="form__status" data-form-status role="status" aria-live="polite" />
          </div>
        </form>
        {requestsError ? (
          <p className="body-copy" role="status" data-reveal>
            {account.repos.historyFailed}
          </p>
        ) : history.length ? (
          <div className="repo-history" data-reveal>
            <p className="field__label">{account.repos.history}</p>
            <ul>
              {history.map((r) => (
                <li key={r.id}>
                  <span>@{r.github_username}</span>
                  <span className={`badge badge--${r.status === "granted" ? "live" : "soft"}`}>{account.repos.statuses[r.status]}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Chapter>

      <Chapter scene="newsletter" id="newsletter" chapter={account.newsletter.eyebrow} dark={isDark("console", "newsletter")}>
        <p className="eyebrow" data-reveal>
          {account.newsletter.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {account.newsletter.title}
        </h2>
        <p className="body-copy" data-reveal>
          {!user.email ? account.newsletter.needsEmail : newsletter === "unavailable" ? account.newsletter.unavailable : newsletter === "confirmed" ? account.newsletter.subscribed : newsletter === "pending" ? account.newsletter.pending : account.newsletter.none}
        </p>
        {user.email && newsletter !== "unavailable" ? (
          <form className="actions" action="/api/account/newsletter" method="post" data-ajax-form data-sending-text="…" data-reveal>
            <input type="hidden" name="action" value={subscribed ? "unsubscribe" : "subscribe"} />
            <button type="submit" className={subscribed ? "btn btn--secondary" : "btn btn--primary"}>
              <span className="btn__label">{subscribed ? account.newsletter.off : account.newsletter.on}</span>
            </button>
            <p className="form__status" data-form-status role="status" aria-live="polite" />
          </form>
        ) : null}
      </Chapter>

      <Chapter scene="session" chapter={account.session.eyebrow} dark={isDark("console", "session")}>
        <p className="eyebrow" data-reveal>
          {account.session.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {account.session.title}
        </h2>
        <p className="body-copy" data-reveal>
          {account.session.body}
        </p>
        <SignOutForm className="actions">
          <button type="submit" className={isDark("console", "session") ? "btn btn--light" : "btn btn--secondary"}>
            <span className="btn__label">{account.session.signOut}</span>
          </button>
        </SignOutForm>
      </Chapter>
      <Outro scene="session" />
    </SpinePage>
  );
}
