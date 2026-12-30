import { useApp } from '../../context/AppContext';

export default function PageHeader({ titleWhite, titleAccent, subtitle }) {
  const {
    walletConnected,
    isCorrectNetwork,
    chainDataLoading,
    connectWallet,
    disconnectWallet,
    switchToBscTestnet,
  } = useApp();

  const toggleConnection = () => {
    if (!walletConnected) return connectWallet();
    if (!isCorrectNetwork) return switchToBscTestnet();
    return disconnectWallet();
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
      <div className="min-w-0">
        <h1 className="font-display font-bold text-2xl sm:text-[32px] leading-tight tracking-tight">
          <span className="text-white">{titleWhite} </span>
          {titleAccent && (
            <span className="bg-gradient-to-r from-[#00E5FF] via-[#22D3EE] to-[#3B82F6] bg-clip-text text-transparent">
              {titleAccent}
            </span>
          )}
        </h1>
        {subtitle && (
          <p className="text-sm text-[#B8C9E8] mt-1">{subtitle}</p>
        )}
      </div>

      <button
        type="button"
        onClick={toggleConnection}
        disabled={chainDataLoading}
        className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-400/55 bg-[#041541]/80 hover:bg-[#07205E]/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        title={walletConnected ? 'Disconnect wallet' : 'Connect a BSC-compatible wallet'}
      >
        <span
          className={`w-2.5 h-2.5 rounded-full ${
            walletConnected && isCorrectNetwork
              ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
              : 'bg-rose-400 shadow-[0_0_8px_#fb7185]'
          }`}
        />
        <span className="text-xs font-semibold text-white">
          {!walletConnected
            ? 'Connect Wallet'
            : isCorrectNetwork
            ? 'Wallet Connected'
            : 'Switch to BSC Testnet'}
        </span>
      </button>
    </div>
  );
}
