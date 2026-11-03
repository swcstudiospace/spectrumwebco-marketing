import Link from "next/link";
import { redirect } from "next/navigation";
import { SignIn } from "@/components/auth/SignIn";
import { WalletLinks } from "@/components/auth/wallet/WalletList";
import { Chapter, IntroChapter, Outro, SpinePage } from "@/components/Spine";
import { parseLoginFailure } from "@/lib/auth/core/login-failure";
import { authMethods } from "@/lib/auth/core/methods";
import { auth } from "@/lib/content";
import { safeNext } from "@/lib/http";
import { pageMetadata } from "@/lib/seo";
import { isDark } from "@/lib/rigs/states";
import { currentUser } from "@/lib/supabase/server";

export const metadata = pageMetadata({ title: auth.title, description: auth.intro, path: "/login", noindex: true });

const labels = [
  { key: "gate", text: "Access gate" },
  { key: "key-0", text: "Google" },
  { key: "key-1", text: "X" },
  { key: "key-2", text: "Email link" },
  { key: "key-3", text: "Mobile code" },
  { key: "key-4", text: "Wallet" },
  { key: "flaps", text: "Access granted" },
  { key: "shield", text: "Protected session" },
  { key: "safe", text: "No passwords stored" },
];

export default async function LoginPage(props: PageProps<"/login">) {
  const params = await props.searchParams;
  const next = safeNext(typeof params.next === "string" ? params.next : null);
  const failure = parseLoginFailure(params);
  const user = await currentUser();
  // A refused sign-in (/auth/callback, /auth/confirm) lands here with an error: a visitor who is already signed in
  // as someone else must be told the new attempt failed, not be sent on to the old account as if it had worked.
  if (user && !failure) redirect(next);
  const methods = await authMethods();

  return (
    <SpinePage rig="gate" mode="Access gate" labels={labels} label={auth.title}>
      <IntroChapter scene="hero" chapter={auth.eyebrow} eyebrow={auth.eyebrow} title={auth.title}>
        <p className="lede" data-hero-item>
          {auth.intro}
        </p>
        <p className="auth-jump">
          <a className="text-link" href="#sign-in">
            {auth.jump}
          </a>
        </p>
      </IntroChapter>

      <Chapter id="sign-in" scene="signin" chapter="Sign in" wide>
        <p className="eyebrow" data-reveal>
          {auth.signin.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {auth.signin.title}
        </h2>
        <SignIn
          next={next}
          methods={methods}
          failure={failure ?? undefined}
          openWallet={params.wallet === "1"}
          walletLinks={(["ethereum", "solana"] as const).map((chain) => (
            <section key={chain} className="auth__wallet-chain">
              <h3>{auth.methods[chain]}</h3>
              <WalletLinks chain={chain} next={next} />
            </section>
          ))}
        />
      </Chapter>

      <Chapter scene="unlock" chapter={auth.unlock.eyebrow} dark={isDark("gate", "unlock")}>
        <p className="eyebrow" data-reveal>
          {auth.unlock.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {auth.unlock.title}
        </h2>
        <ul className="tick-blocks" data-reveal>
          {auth.unlock.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Chapter>

      <Chapter scene="safety" chapter={auth.safety.eyebrow} dark={isDark("gate", "safety")}>
        <p className="eyebrow" data-reveal>
          {auth.safety.eyebrow}
        </p>
        <h2 className="chapter__title" data-split>
          {auth.safety.title}
        </h2>
        <p className="body-copy" data-reveal>
          {auth.safety.body}
        </p>
        <p className="back-link" data-reveal>
          <Link href="/privacy" className="text-link">
            Read the Privacy Policy
          </Link>
        </p>
      </Chapter>
      <Outro scene="safety" />
    </SpinePage>
  );
}
