import { site } from "@/lib/content";
import type { DetectedWallet } from "@/lib/auth/wallet/detect";
import type { Chain } from "@/lib/auth/wallet/links";
import { walletLinkOrigin } from "@/lib/auth/wallet/links";
import { EXCLUDED_HEADING, EXCLUDED_REASON_COPY, excluded, registryLinks, type WalletEntry } from "@/lib/auth/wallet/registry";
import "./wallet.css";

// An icon only ever arrives here as a sanitized data URI (detect.ts), shown through <img>; otherwise the
// registry's two letters stand in, so the list makes no third-party request.
function Mark({ icon, monogram }: { icon: string | null; monogram: string }) {
  return (
    <span className="wallet-item__mark" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- an inline data URI: next/image has nothing to optimise */}
      {icon ? <img src={icon} alt="" width={32} height={32} /> : monogram}
    </span>
  );
}

// Plain anchors with no hook and no client boundary, so the login page can render them on the server and they
// work on a phone whose JavaScript never starts. Each opens this same page inside the wallet app's own browser,
// where the wallet injects a provider. `onOpen` is for the client picker only.
export function WalletLinks({ chain, next, onOpen }: { chain: Chain; next: string; onOpen?: (entry: WalletEntry) => void }) {
  let origin: string;
  try {
    origin = walletLinkOrigin(site.url);
  } catch {
    return null;
  }
  return (
    <ul className="wallet-list">
      {registryLinks(chain, origin, next).map(({ entry, href }) => (
        <li key={entry.id}>
          <a className="wallet-item" href={href} rel="noopener noreferrer" data-wallet={entry.id} onClick={onOpen ? () => onOpen(entry) : undefined}>
            <Mark icon={null} monogram={entry.monogram} />
            <span className="wallet-item__name">{entry.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

// The no-injected-wallet empty state (EC-12): every excluded wallet with its reason as plain text — names
// only, no anchors, so this can never become a sign attempt. Hook-free like WalletLinks, same server story.
// It renders whenever the picker shows the app links, so the heading qualifies the disclaimer: Brave and
// Rabby are offered as detected-wallet buttons when injected, and the only true statement is that they are
// not offered as an app link.
export function ExcludedWalletNotes() {
  return (
    <>
      <p className="wallet-note">{EXCLUDED_HEADING}</p>
      <ul className="wallet-list">
        {excluded.map((item) => (
          <li key={item.id} data-excluded={item.id}>
            <span className="wallet-item__name">{item.name}</span> — {EXCLUDED_REASON_COPY[item.reason]}
          </li>
        ))}
      </ul>
    </>
  );
}

export function DetectedWalletButtons({ wallets, busy, onPick }: { wallets: readonly DetectedWallet[]; busy: boolean; onPick: (wallet: DetectedWallet) => void }) {
  return (
    <ul className="wallet-list">
      {wallets.map((wallet) => (
        <li key={wallet.key}>
          <button type="button" className="wallet-item" disabled={busy} onClick={() => onPick(wallet)} data-wallet={wallet.registryId ?? "other"}>
            <Mark icon={wallet.icon} monogram={(wallet.name.slice(0, 2) || "?").toUpperCase()} />
            <span className="wallet-item__name">{wallet.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
