import { useState, useEffect } from 'react';
import {
  RefreshCw,
  Calendar,
  Clock,
  Gem,
  History,
  Trophy,
  Info,
  CheckCircle2,
  Wallet,
  Copy,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { UsdtBadge, ReentryCycleGraphic } from '../components/common/Icons';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';

export default function ReEntry() {
  const { user, reentryCount, reentryHistory, executeReentry, copyText } = useApp();
  const [paymentMethod, setPaymentMethod] = useState('USDT (BEP-20)');
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Live ticking countdown initialized to 2d 6h 32m
  const [secondsLeft, setSecondsLeft] = useState(2 * 86400 + 6 * 3600 + 32 * 60 + 18);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);

  const handleConfirm = () => {
    executeReentry(paymentMethod);
    setConfirmOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Re-"
        titleAccent="entry"
        subtitle="Rejoin and continue your journey with CLUB36."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={RefreshCw}
          label="Re-entry Count"
          value={`${reentryCount} / 3`}
          variant="cyan"
        />
        <StatCard
          icon={Calendar}
          label="Next Re-entry Date"
          value="Nov 30, 2025"
          variant="purple"
        />
        <StatCard
          icon={Clock}
          label="Time Remaining"
          value={`${days}d ${hours}h ${mins}m`}
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.eliteDiamond}
          imgAlt="Re-entry Fee Diamond"
          label="Re-entry Fee"
          value="$25.00"
          subValue="USDT"
          variant="purple"
        />
      </div>

      {/* Row 2: Request Re-entry + Re-entry History */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Request Re-entry"
          subtitle="Pay the re-entry fee to continue your participation in CLUB36."
          icon={RefreshCw}
          className="xl:col-span-6"
        >
          <div className="rounded-xl p-4 bg-[#041442]/80 border border-[#00A0FF]/35 flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
            <div className="flex items-center gap-3 pr-4 sm:border-r border-[#00A0FF]/25">
              <img
                src={ASSETS.eliteDiamond}
                alt="Re-entry Fee"
                className="w-14 h-14 object-contain club-blend-image shrink-0"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-xs text-[#B8C9E8]">Re-entry Fee</p>
                <p className="font-display font-bold text-xl text-white tabular-nums">
                  $25.00 <span className="text-sm font-semibold text-[#D6E4FF]">USDT</span>
                </p>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-[#E2EEFF]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Keep your current position
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Continue earning rewards
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Maintain your team
              </li>
            </ul>
          </div>

          <div className="space-y-3 mt-auto">
            <div>
              <label className="block text-xs font-semibold text-[#D6E4FF] mb-1.5">
                Payment Method
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 pointer-events-none">
                  <UsdtBadge size={22} />
                </div>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="appearance-none club-input w-full pl-11 pr-9 py-2.5 text-sm font-medium cursor-pointer"
                >
                  <option value="USDT (BEP-20)">USDT (BEP-20)</option>
                  <option value="CLUB36 Wallet Balance">CLUB36 Wallet Balance</option>
                  <option value="BNB Smart Chain (Swap)">BNB Smart Chain (Swap)</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#B8C9E8] absolute right-3 pointer-events-none" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={reentryCount >= 3}
              className="club-btn-primary w-full py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Wallet className="w-4 h-4" />
              {reentryCount >= 3 ? 'Cycle Limit Reached (3/3)' : 'Proceed to Re-entry →'}
            </button>
          </div>
        </SectionCard>

        <SectionCard
          title="Re-entry History"
          icon={History}
          className="xl:col-span-6"
          action={
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5]">
              {reentryHistory.length} Records <ArrowRight className="w-3.5 h-3.5" />
            </span>
          }
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[460px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Transaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
                {reentryHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.04]">
                    <td className="py-3 pr-3 text-[#D6E4FF] whitespace-nowrap">{item.date}</td>
                    <td className="py-3 px-3 font-mono-num font-semibold text-white whitespace-nowrap">
                      {item.amount}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => copyText(item.hash, `Transaction hash ${item.hash} copied.`)}
                        className="inline-flex items-center gap-1 text-[#00D9F5] hover:text-white cursor-pointer"
                        title="Copy hash"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Re-entry Benefits + Important Information */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Re-entry Benefits"
          icon={Trophy}
          iconClass="text-amber-400"
          className="xl:col-span-6"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <ul className="space-y-3 text-sm text-[#E2EEFF] flex-1">
              {[
                'Keep your active position',
                'Continue earning commissions',
                'Maintain your team structure',
                'Unlock higher rewards',
              ].map((b) => (
                <li key={b} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <img
              src={ASSETS.trophy}
              alt="CLUB36 Trophy"
              className="w-36 h-36 object-contain rounded-xl club-blend-image shrink-0"
              referrerPolicy="no-referrer"
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Important Information"
          icon={Info}
          className="xl:col-span-6"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <ul className="space-y-3 text-sm text-[#D6E4FF] flex-1 list-disc list-inside marker:text-[#00D9F5]">
              <li>Re-entry fee: $25.00 USDT per cycle</li>
              <li>You can re-enter up to 3 times</li>
              <li>Next re-entry available after 30 days</li>
              <li>Make sure to use the correct network (BEP-20)</li>
            </ul>
            <div className="shrink-0">
              <ReentryCycleGraphic />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Confirm Re-entry Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Demo Re-entry"
        subtitle="Simulated frontend confirmation — no real blockchain transaction is broadcast."
      >
        <div className="space-y-3 text-sm">
          <div className="p-3.5 rounded-xl bg-[#04113A] border border-[#00A0FF]/35 space-y-2">
            <div className="flex justify-between">
              <span className="text-[#B8C9E8]">Payment Method</span>
              <span className="text-white font-semibold">{paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8C9E8]">Re-entry Fee</span>
              <span className="font-mono-num text-[#00F0FF] font-bold">$25.00 USDT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B8C9E8]">Current Balance</span>
              <span className="font-mono-num text-white">${user.walletBalance.toFixed(2)} USDT</span>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-[#00A0FF]/40 text-[#D6E4FF] hover:text-white hover:bg-white/5 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="club-btn-primary flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
            >
              Confirm Re-entry
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
