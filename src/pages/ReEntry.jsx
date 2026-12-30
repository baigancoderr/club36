import { useState } from 'react';
import { RefreshCw, History, Info, Wallet, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { useApp } from '../context/AppContext';

export default function ReEntry() {
  const {
    walletConnected,
    isCorrectNetwork,
    contractData,
    reentryHistory,
    pendingAction,
    fundBasicReentry,
    triggerBasicReentry,
  } = useApp();
  const [useBalance, setUseBalance] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const overview = contractData?.overview;
  const reserve = overview?.reentryReserve ?? 0;
  const canTrigger = reserve >= 36;

  const handleConfirm = async () => {
    const success = await fundBasicReentry('36', useBalance);
    if (success) setConfirmOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Basic Auto"
        titleAccent="Re-entry"
        subtitle="Fund the contract reserve to create a new $36 position under your own ID."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={RefreshCw}
          label="Completed Re-entries"
          value={String(overview?.reentryCount ?? 0)}
          variant="cyan"
        />
        <StatCard
          icon={Wallet}
          label="Re-entry Reserve"
          value={`$${reserve.toFixed(2)}`}
          subValue="USDT"
          variant="purple"
        />
        <StatCard
          icon={CheckCircle2}
          label="Fee per Re-entry"
          value="$36.00"
          subValue="USDT"
          variant="cyan"
        />
        <StatCard
          icon={History}
          label="Total Positions"
          value={String(contractData?.positionIds.length ?? 0)}
          variant="purple"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Fund Basic Auto Re-entry"
          subtitle="Each completed re-entry uses $36 from your reserve and follows the contract's normal registration distribution."
          icon={RefreshCw}
          className="xl:col-span-5"
        >
          <div className="space-y-4">
            <label className="flex items-start gap-3 rounded-xl border border-[#00A0FF]/30 bg-[#041442]/80 p-3 text-sm">
              <input
                type="radio"
                name="reentry-source"
                checked={!useBalance}
                onChange={() => setUseBalance(false)}
              />
              <span>
                <strong className="block text-white">USDT in connected wallet</strong>
                <span className="text-xs text-[#9BB4DC]">
                  Requires an exact USDT allowance for the Global Club contract.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 rounded-xl border border-[#00A0FF]/30 bg-[#041442]/80 p-3 text-sm">
              <input
                type="radio"
                name="reentry-source"
                checked={useBalance}
                onChange={() => setUseBalance(true)}
              />
              <span>
                <strong className="block text-white">CLUB36 claimable balance</strong>
                <span className="text-xs text-[#9BB4DC]">
                  Uses withdrawable earnings transferred to the Global Club module.
                </span>
              </span>
            </label>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={!walletConnected || !isCorrectNetwork || !overview?.isRegistered || Boolean(pendingAction)}
              className="club-btn-primary w-full py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            >
              {pendingAction || 'Add $36 to Re-entry Reserve'}
            </button>
            <button
              type="button"
              onClick={() => triggerBasicReentry(3)}
              disabled={!walletConnected || !isCorrectNetwork || !overview?.isRegistered || !canTrigger || Boolean(pendingAction)}
              className="w-full py-3 rounded-xl text-sm font-semibold border border-[#00A0FF]/45 text-[#D6E4FF] disabled:opacity-50"
            >
              Execute from existing reserve
            </button>
            <p className="text-xs text-[#9BB4DC]">
              The contract has no 3-cycle limit or 30-day timer. It can execute up to three funded re-entries per transaction; any remaining reserve can be triggered later.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title="On-chain Re-entry History"
          icon={History}
          className="xl:col-span-7"
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[520px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Position</th>
                  <th className="py-2.5 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
                {reentryHistory.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-3 text-[#D6E4FF] whitespace-nowrap">{item.date}</td>
                    <td className="py-3 px-3 font-mono-num text-white">${item.amount.toFixed(2)} USDT</td>
                    <td className="py-3 px-3 font-mono-num text-[#D6E4FF]">#{item.positionId}</td>
                    <td className="py-3 pl-3 text-right"><StatusBadge status="Confirmed" /></td>
                  </tr>
                ))}
                {reentryHistory.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#9BB4DC]">
                      No on-chain re-entry records for this wallet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      <div className="club-card px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          Funding the reserve is a real testnet transaction. A re-entry executes only when the reserve reaches $36; verify the wallet and network before approving.
        </span>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm $36 Basic Auto Re-entry"
        subtitle="This submits a real BNB Smart Chain Testnet transaction."
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#04113A] border border-[#00A0FF]/35 text-sm flex justify-between">
            <span className="text-[#B8C9E8]">Reserve contribution</span>
            <strong className="font-mono-num text-[#00F0FF]">$36.00 USDT</strong>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-[#00A0FF]/40 text-[#D6E4FF] text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={Boolean(pendingAction)}
              className="club-btn-primary flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50"
            >
              {pendingAction || 'Confirm in wallet'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
