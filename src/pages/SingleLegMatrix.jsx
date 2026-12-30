import { Network, Users, Coins, Info } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import { useApp } from '../context/AppContext';

function NeighborList({ title, addresses, directs, eligible }) {
  const rows = addresses.map((address, index) => ({ address, directs: directs[index], eligible: eligible[index], level: index + 1 }))
    .filter((row) => row.address !== '0x0000000000000000000000000000000000000000');

  return (
    <SectionCard title={title} icon={Network}>
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={`${row.level}-${row.address}`} className="flex items-center justify-between gap-3 rounded-lg bg-[#041442]/80 border border-[#00A0FF]/20 px-3 py-2 text-xs">
            <span className="text-[#D6E4FF]">Level {row.level} · {row.address.slice(0, 6)}...{row.address.slice(-4)}</span>
            <span className={row.eligible ? 'text-emerald-400' : 'text-amber-300'}>
              {row.directs} directs {row.eligible ? '· Eligible' : '· Not qualified'}
            </span>
          </div>
        ))}
        {rows.length === 0 && <p className="text-xs text-[#9BB4DC]">No neighbors at this position yet.</p>}
      </div>
    </SectionCard>
  );
}

export default function SingleLegMatrix() {
  const { contractData } = useApp();
  const overview = contractData?.overview;
  const singleLeg = contractData?.singleLeg;

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Single Leg"
        titleAccent="Matrix"
        subtitle="Live 10-upline and 10-downline seniority neighbors from the Core contract."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Network} label="Matrix Slots" value="20" subValue="10 up + 10 down" variant="cyan" />
        <StatCard icon={Users} label="Qualified Directs" value={`${overview?.directReferralsCount ?? 0} / 3`} variant="purple" />
        <StatCard icon={Coins} label="Single-leg Earnings" value={`$${(overview?.singleLegIncome ?? 0).toFixed(2)}`} subValue="USDT" variant="cyan" />
        <StatCard icon={Coins} label="Income Sharing" value={`$${(overview?.incomeSharingIncome ?? 0).toFixed(2)}`} subValue="USDT" variant="purple" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <NeighborList
          title="10 Seniority Uplines"
          addresses={singleLeg?.uplines ?? []}
          directs={singleLeg?.uplineDirects ?? []}
          eligible={singleLeg?.uplineEligible ?? []}
        />
        <NeighborList
          title="10 Seniority Downlines"
          addresses={singleLeg?.downlines ?? []}
          directs={singleLeg?.downlineDirects ?? []}
          eligible={singleLeg?.downlineEligible ?? []}
        />
      </div>

      <div className="club-card px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          This view shows the contract’s 20 neighboring seniority slots, not a full 20-level referral tree. Each $0.20 slot requires at least three direct referrals; history beyond these neighbors needs indexing.
        </span>
      </div>
    </div>
  );
}
