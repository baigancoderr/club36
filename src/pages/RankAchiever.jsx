import { useApp } from '../context/AppContext';
import { Trophy, Users, Star, Coins, Info, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';

const RANK_REQUIREMENTS = [
  { rank: 1, directs: 10, team: 81, legRank: null },
  { rank: 2, directs: 20, team: 243, legRank: 1 },
  { rank: 3, directs: 30, team: 729, legRank: 2 },
  { rank: 4, directs: 40, team: 2187, legRank: 3 },
  { rank: 5, directs: 50, team: 6561, legRank: 4 },
];

export default function RankAchiever() {
  const { contractData, claimRankRewards, pendingAction, walletConnected, isCorrectNetwork } = useApp();
  const overview = contractData?.overview;
  const rank = overview?.rank ?? 0;

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Rank"
        titleAccent="Achiever"
        subtitle="Rank and pending pool rewards read from CLUB36 Core."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Trophy} label="Current Contract Rank" value={`Rank ${rank}`} variant="cyan" />
        <StatCard icon={Users} label="Direct Referrals" value={String(overview?.directReferralsCount ?? 0)} variant="purple" />
        <StatCard icon={Users} label="Total Team" value={Number(overview?.totalTeamCount ?? 0).toLocaleString()} variant="cyan" />
        <StatCard icon={Coins} label="Unsettled Rank Rewards" value={`$${(overview?.pendingRankRewards ?? 0).toFixed(2)}`} subValue="USDT" variant="purple" />
      </div>

      <SectionCard title="Contract Rank Requirements" icon={Star}>
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[560px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                <th className="py-2.5 pr-3">Rank</th>
                <th className="py-2.5 px-3">Required directs</th>
                <th className="py-2.5 px-3">Required team</th>
                <th className="py-2.5 pl-3 text-right">Leg condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00A0FF]/15 text-sm">
              {RANK_REQUIREMENTS.map((item) => (
                <tr key={item.rank}>
                  <td className="py-3 pr-3 font-semibold text-white">Rank {item.rank}{rank >= item.rank ? ' · Achieved' : ''}</td>
                  <td className="py-3 px-3 text-[#D6E4FF]">{item.directs}</td>
                  <td className="py-3 px-3 text-[#D6E4FF]">{item.team.toLocaleString()}</td>
                  <td className="py-3 pl-3 text-right text-[#D6E4FF]">
                    {item.legRank ? `2 legs at Rank ${item.legRank}` : 'No separate leg condition'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-2 mt-4 text-xs text-[#9BB4DC]">
          <CheckCircle2 className="w-4 h-4 text-[#00D9F5]" />
          The contract rank is already computed on-chain; this screen does not estimate promotion from incomplete data.
        </div>
      </SectionCard>

      <SectionCard title="Rank Pool Rewards" icon={Coins}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-white">Unsettled rewards: ${(overview?.pendingRankRewards ?? 0).toFixed(2)} USDT</p>
            <p className="text-xs text-[#9BB4DC] mt-1">Claiming settles the pending amount into your CLUB36 claimable balance.</p>
          </div>
          <button
            type="button"
            onClick={claimRankRewards}
            disabled={!walletConnected || !isCorrectNetwork || !overview?.isRegistered || (overview?.pendingRankRewards ?? 0) <= 0 || Boolean(pendingAction)}
            className="club-btn-primary px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            {pendingAction || 'Claim rank rewards'}
          </button>
        </div>
      </SectionCard>

      <div className="club-card px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          The contract does not define the UI rank titles, fixed bonuses or a global leaderboard shown by the former demo screen. Those remain out of scope until the product rules and an indexer are specified.
        </span>
      </div>
    </div>
  );
}
