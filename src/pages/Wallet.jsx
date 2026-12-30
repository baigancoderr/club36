import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowLeftRight,
  BarChart3,
  TrendingUp,
  Info,
  Copy,
  Coins,
  Clock,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { Wallet3DIcon, UsdtBadge, BnbBadge } from '../components/common/Icons';
import { useApp } from '../context/AppContext';

export default function Wallet() {
  const {
    user,
    walletConnected,
    isCorrectNetwork,
    contractData,
    chainDataLoading,
    pendingAction,
    recentOnchainTransactions,
    withdrawEarnings,
    copyText,
    showToast,
  } = useApp();
  const [modalType, setModalType] = useState(null);
  const availableToWithdraw = contractData?.overview.totalAvailableToWithdraw ?? 0;
  const walletActivity = recentOnchainTransactions.map((transaction) => ({
    id: transaction.hash,
    type: 'withdraw',
    label: transaction.label,
    date: transaction.hash,
    status: 'Confirmed',
  }));
  const handleWithdrawConfirm = async () => {
    const success = await withdrawEarnings();
    if (success) setModalType(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Wallet"
        titleAccent=""
        subtitle="Manage your wallet, balance and transactions."
      />

      {/* Row 1: Balance Hero + 4 Action Tiles */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-5 club-card-purple p-5 flex items-center gap-4">
          <div className="shrink-0 flex items-center">
            <Wallet3DIcon size={104} />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm text-[#D6E4FF] font-medium">USDT in Wallet</p>
            <p className="font-display font-bold text-3xl sm:text-4xl text-white tabular-nums leading-tight mt-0.5">
              {user.walletBalance.toFixed(2)}{' '}
              <span className="text-lg sm:text-xl font-semibold text-[#E2EEFF]">USDT</span>
            </p>
            <p className="text-xs font-semibold text-emerald-400 mt-1 tabular-nums">
              Contract withdrawals go to this wallet address.
            </p>
          </div>
        </div>

        <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => showToast('Send USDT to your connected wallet using your wallet app.', 'info')}
            disabled={!walletConnected}
            className="club-stat-cyan p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-50"
          >
            <span className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 flex items-center justify-center">
              <ArrowDown className="w-5 h-5" />
            </span>
            <span className="text-xs sm:text-sm font-semibold text-white">Deposit USDT</span>
          </button>

          <button
            type="button"
            onClick={() => setModalType('withdraw')}
            disabled={!walletConnected || !isCorrectNetwork || availableToWithdraw <= 0 || Boolean(pendingAction)}
            className="club-stat-purple p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-50"
          >
            <span className="w-11 h-11 rounded-full bg-[#D51CFF]/20 border border-[#E879F9]/60 text-[#F0ABFC] flex items-center justify-center">
              <ArrowUp className="w-5 h-5" />
            </span>
            <span className="text-xs sm:text-sm font-semibold text-white">Withdraw USDT</span>
          </button>

          <button
            type="button"
            disabled
            className="club-stat-cyan p-4 flex flex-col items-center justify-center gap-2 text-center cursor-not-allowed opacity-50"
          >
            <span className="w-11 h-11 rounded-full bg-[#00D9F5]/20 border border-[#00D9F5]/60 text-[#67E8F9] flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5" />
            </span>
            <span className="text-xs sm:text-sm font-semibold text-white">Swap Tokens</span>
          </button>

          <Link
            to="/transactions"
            className="club-stat-cyan p-4 flex flex-col items-center justify-center gap-2 text-center"
          >
            <span className="w-11 h-11 rounded-full bg-[#3B82F6]/20 border border-[#60A5FA]/60 text-[#93C5FD] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </span>
            <span className="text-xs sm:text-sm font-semibold text-white">View History</span>
          </Link>
        </div>
      </div>

      {/* Row 2: Balance Overview Chart + Wallet Information */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Balance Overview"
          icon={TrendingUp}
          className="xl:col-span-8"
        >
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#B8C9E8]">USDT held in your wallet</span>
              <strong className="font-mono-num text-white">{user.walletBalance.toFixed(2)} USDT</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#B8C9E8]">Available to withdraw from CLUB36</span>
              <strong className="font-mono-num text-[#00E5FF]">{availableToWithdraw.toFixed(2)} USDT</strong>
            </div>
            <p className="text-xs text-[#9BB4DC]">
              Historical balance charts require transaction indexing; no demo chart is shown as on-chain history.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title="Wallet Information"
          icon={Info}
          className="xl:col-span-4"
        >
          <div className="divide-y divide-[#00A0FF]/18 text-sm flex-1 flex flex-col justify-center">
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8C9E8]">Wallet Address</span>
              <button
                type="button"
                onClick={() => copyText(user.walletFull, 'Wallet address copied!')}
                className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-white hover:text-[#00D9F5] cursor-pointer"
              >
                {user.walletShort}
                <Copy className="w-3.5 h-3.5 text-[#00D9F5]" />
              </button>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8C9E8]">Network</span>
              <span className="inline-flex items-center gap-2 font-semibold text-white">
                <BnbBadge size={20} />
                {user.network}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8C9E8]">USDT in Wallet</span>
              <span className="font-mono-num font-semibold text-white">{user.walletBalance.toFixed(2)} USDT</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8C9E8]">Total Withdrawals</span>
              <span className="font-mono-num font-semibold text-white">
                {(contractData?.overview.totalWithdrawn ?? 0).toFixed(2)} USDT
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#B8C9E8]">Last Activity</span>
              <span className="text-xs text-[#D6E4FF]">
                {recentOnchainTransactions[0]?.hash || 'No confirmed action in this session'}
              </span>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Token Balance + Recent Wallet Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Token Balance"
          icon={Coins}
          iconClass="text-amber-400"
          className="xl:col-span-6"
        >
          <div className="space-y-3 my-auto">
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25">
              <div className="flex items-center gap-3 min-w-0">
                <UsdtBadge size={38} />
                <div className="min-w-0">
                  <p className="font-semibold text-white text-sm">
                    USDT <span className="text-[#9BB4DC] font-normal">(Tether)</span>
                  </p>
                  <p className="text-xs text-[#9BB4DC] tabular-nums">
                    ≈ ${user.walletBalance.toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-num font-bold text-white text-base">
                  {user.walletBalance.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(user.walletFull, 'USDT BEP-20 deposit address copied.')}
                  className="club-btn-gold-outline hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  View Details →
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25">
              <div className="flex items-center gap-3 min-w-0">
                <BnbBadge size={38} />
                <div className="min-w-0">
                  <p className="font-semibold text-white text-sm">
                    BNB <span className="text-[#9BB4DC] font-normal">(Binance Coin)</span>
                  </p>
                  <p className="text-xs text-[#9BB4DC] tabular-nums">Native BNB for testnet gas</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-num font-bold text-white text-base">
                  {Number(user.bnbBalance).toFixed(4)}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(user.walletFull, 'BNB BEP-20 address copied.')}
                  className="club-btn-gold-outline hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  View Details →
                </button>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Wallet Activity"
          icon={Clock}
          className="xl:col-span-6"
          action={
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="space-y-2.5 my-auto">
            {walletActivity.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-2 border-b border-[#00A0FF]/15 last:border-b-0 text-xs sm:text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                      item.type === 'deposit'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : item.type === 'withdraw'
                        ? 'bg-[#D51CFF]/20 text-[#E879F9]'
                        : 'bg-[#00D9F5]/20 text-[#00D9F5]'
                    }`}
                  >
                    {item.type === 'deposit' ? (
                      <ArrowDown className="w-3.5 h-3.5" />
                    ) : item.type === 'withdraw' ? (
                      <ArrowUp className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <span className="text-white font-medium truncate">{item.label}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline text-xs text-[#9BB4DC]">{item.date}</span>
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
            {walletActivity.length === 0 && (
              <p className="text-xs text-[#9BB4DC] py-3">No confirmed wallet actions in this session.</p>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Security Bar */}
      <div className="club-card px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <ShieldCheck className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          Wallet balance and CLUB36 claimable funds are read from BNB Smart Chain Testnet. In-app deposits and token swaps are not supported by these contracts.
        </span>
      </div>

      {/* Interactive Wallet Action Modal */}
      <Modal
        open={modalType === 'withdraw'}
        onClose={() => setModalType(null)}
        title="Withdraw CLUB36 earnings"
        subtitle={`Network: ${user.network} • This sends your full available CLUB36 balance to your connected wallet.`}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-[#04113A] border border-[#00A0FF]/35 p-3.5 text-sm flex justify-between">
            <span className="text-[#B8C9E8]">Full available withdrawal</span>
            <strong className="font-mono-num text-[#00E5FF]">{availableToWithdraw.toFixed(2)} USDT</strong>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setModalType(null)}
              className="flex-1 py-2.5 rounded-xl border border-[#00A0FF]/40 text-[#D6E4FF] hover:text-white text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleWithdrawConfirm}
              disabled={chainDataLoading || Boolean(pendingAction)}
              className="club-btn-primary flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
            >
              {pendingAction || 'Confirm withdrawal'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
