import { site } from "@/lib/content";
import type { DetectedWallet } from "@/lib/auth/wallet/detect";
import type { Chain } from "@/lib/auth/wallet/links";
import { walletLinkOrigin } from "@/lib/auth/wallet/links";
import { registryLinks, type WalletEntry } from "@/lib/auth/wallet/registry";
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
