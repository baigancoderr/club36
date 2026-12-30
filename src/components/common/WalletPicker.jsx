import { X, Wallet } from 'lucide-react';

export default function WalletPicker({ isOpen, wallets, discoveryComplete, onConnect, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#01061E]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-picker-title"
        className="club-card w-full max-w-md p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#00A0FF]/30 pb-3">
          <div>
            <h2 id="wallet-picker-title" className="font-display text-lg font-bold text-white">
              Choose a wallet
            </h2>
            <p className="mt-1 text-xs text-[#B8C9E8]">
              Select the browser wallet you want to connect.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet selection"
            className="rounded-lg p-2 text-[#B8C9E8] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          {wallets.map((wallet) => (
            <button
              key={wallet.id}
              type="button"
              onClick={() => onConnect(wallet.id)}
              className="flex w-full items-center gap-3 rounded-xl border border-[#00A0FF]/30 bg-[#061A52]/70 px-4 py-3 text-left text-sm font-semibold text-white transition-colors hover:border-[#00E5FF] hover:bg-[#087BFF]/20"
            >
              <Wallet className="h-5 w-5 shrink-0 text-[#00E5FF]" />
              <span>{wallet.name}</span>
            </button>
          ))}

          {!wallets.length && !discoveryComplete && (
            <p className="rounded-xl bg-white/[0.04] px-4 py-5 text-center text-sm text-[#B8C9E8]">
              Searching for browser wallets…
            </p>
          )}
          {!wallets.length && discoveryComplete && (
            <p className="rounded-xl bg-white/[0.04] px-4 py-5 text-center text-sm text-[#B8C9E8]">
              No injected wallet detected. Install or enable a browser wallet, then reload this page.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
