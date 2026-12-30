import { Coins, CalendarDays, Wallet, TrendingUp, Info, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import { useApp } from '../context/AppContext';

export default function Commissions() {
  const { contractData } = useApp();
  const overview = contractData?.overview;
  const rows = [
    { label: 'Direct referral', amount: overview?.directIncome ?? 0 },
    { label: 'Unilevel (tiers 2–15)', amount: overview?.levelIncome ?? 0 },
    { label: 'Single-leg matrix', amount: overview?.singleLegIncome ?? 0 },
    { label: 'Income sharing', amount: overview?.incomeSharingIncome ?? 0 },
    { label: 'Rank pool', amount: overview?.rankIncome ?? 0 },
    {
      label: 'Global Club',
      amount:
        (overview?.globalClubAutoWithdrawIncome ?? 0) +
        (overview?.globalClub10PercentIncome ?? 0),
    },
  ];
  const lifetimeEarnings = rows.reduce((total, item) => total + item.amount, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Commi"
        titleAccent="ssions"
        subtitle="Cumulative earnings read from the CLUB36 contracts."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Coins} label="Total Earnings" value={`$${lifetimeEarnings.toFixed(2)}`} subValue="USDT" variant="cyan" />
        <StatCard icon={CalendarDays} label="Direct Income" value={`$${(overview?.directIncome ?? 0).toFixed(2)}`} subValue="USDT" variant="purple" />
        <StatCard icon={TrendingUp} label="Rank Rewards Pending" value={`$${(overview?.pendingRankRewards ?? 0).toFixed(2)}`} subValue="USDT" variant="cyan" />
        <StatCard icon={Wallet} label="Available to Withdraw" value={`$${(overview?.totalAvailableToWithdraw ?? 0).toFixed(2)}`} subValue="USDT" variant="purple" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <SectionCard title="On-chain Earnings Breakdown" icon={TrendingUp} className="xl:col-span-7">
          <div className="space-y-3">
            {rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 border-b border-[#00A0FF]/15 pb-3 last:border-0">
                <span className="text-sm text-[#D6E4FF]">{row.label}</span>
                <strong className="font-mono-num text-white">${row.amount.toFixed(2)} USDT</strong>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Contract Distribution Rules" icon={Info} className="xl:col-span-5">
          <ul className="space-y-3 text-sm text-[#D6E4FF]">
            {[
              'Direct sponsor: $17 per registration',
              'Unilevel tiers 2–15: $8 total',
              'Single-leg matrix: $4 total',
              'Rank achiever pools: $2 total',
              'Global Club pool: $5',
            ].map((rule) => (
              <li key={rule} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 px-4 py-3 rounded-xl bg-gradient-to-r from-[#087BFF]/30 to-[#7829FF]/35 border border-[#00A0FF]/45 flex items-center justify-center">
            <span className="font-display font-bold text-sm text-white">Registration fee: $36 USDT</span>
          </div>
        </SectionCard>
      </div>

      <div className="club-card px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          The contracts provide cumulative income totals, not date-filtered history. This screen does not invent charts or commission rows; transaction-level history needs event indexing.
        </span>
      </div>
    </div>
  );
}
