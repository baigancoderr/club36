import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Star,
  Users,
  Gift,
  TrendingUp,
  Crown,
  Diamond,
  CheckCircle2,
  ArrowRight,
  Target,
  BarChart3,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import ProgressRing from '../components/common/ProgressRing';
import { RankShield } from '../components/common/Icons';
import { useApp } from '../context/AppContext';
import { RANK_LEVELS, RANK_LEADERBOARD, ASSETS } from '../data/mockData';

export default function RankAchiever() {
  const { user } = useApp();
  const [selectedRank, setSelectedRank] = useState(RANK_LEVELS[2]);

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Rank"
        titleAccent="Achiever"
        subtitle="Achieve higher ranks and unlock bigger rewards."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          imgSrc={ASSETS.trophy}
          imgAlt="Current Rank Trophy"
          label="Current Rank"
          value={user.currentRank}
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.ultimateCrown}
          imgAlt="Next Rank Crown"
          label="Next Rank"
          value={user.nextRank}
          variant="purple"
        />
        <StatCard
          icon={Users}
          label="Your Team"
          value="8,561"
          trend="+15.7%"
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.giftBox}
          imgAlt="Rank Bonus"
          label="Rank Bonus"
          value={selectedRank.bonus + '.00'}
          variant="purple"
        />
      </div>

      {/* Row 2: Rank Levels & Rewards + Your Rank Progress */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Rank Levels & Rewards"
          icon={TrendingUp}
          className="xl:col-span-8"
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 my-auto">
            {RANK_LEVELS.map((rank) => {
              const isSelected = selectedRank.id === rank.id;
              return (
                <button
                  key={rank.id}
                  type="button"
                  onClick={() => setSelectedRank(rank)}
                  className={`flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#2C2446]/65 border-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.35)] scale-[1.03]'
                      : 'bg-[#05184D]/65 border-[#00A0FF]/25 hover:border-[#00D9F5]/60'
                  }`}
                >
                  <RankShield variant={rank.color} size={62} />
                  <p className="font-display font-bold text-sm text-white mt-2">
                    {rank.name}
                  </p>
                  <div
                    className={`w-full mt-2.5 py-2 rounded-xl border text-center ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-400/80 text-amber-300'
                        : 'bg-[#04113A]/85 border-[#00A0FF]/40 text-white'
                    }`}
                  >
                    <p className="font-display font-bold text-base tabular-nums">
                      {rank.bonus}
                    </p>
                    <p className="text-[10px] text-[#B8C9E8]">Bonus</p>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#B8C9E8] mt-3 text-center">
            Selected target: <strong className="text-white">{selectedRank.name}</strong> — Requires{' '}
            <strong className="text-[#00D9F5]">{selectedRank.requirement}</strong>
          </p>
        </SectionCard>

        <SectionCard
          title="Your Rank Progress"
          icon={Target}
          className="xl:col-span-4"
        >
          <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-5 my-auto">
            <div className="shrink-0">
              <ProgressRing
                percentage={user.rankProgress}
                size={142}
                strokeWidth={13}
                id="rankRingGrad"
              />
            </div>
            <div className="w-full space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25">
                <span className="flex items-center gap-2 text-[#B8C9E8]">
                  <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                  Current Rank
                </span>
                <span className="font-bold text-white whitespace-nowrap">{user.currentRank}</span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25">
                <span className="flex items-center gap-2 text-[#B8C9E8]">
                  <Star className="w-4 h-4 text-amber-300 shrink-0" />
                  Target Rank
                </span>
                <span className="font-bold text-amber-300 whitespace-nowrap">{user.nextRank}</span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-[#041442]/80 border border-[#C026FF]/30">
                <span className="flex items-center gap-2 text-[#B8C9E8]">
                  <BarChart3 className="w-4 h-4 text-[#00E5FF] shrink-0" />
                  Progress
                </span>
                <span className="font-bold text-[#00E5FF] tabular-nums whitespace-nowrap">
                  {user.rankProgress}%
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#00A0FF]/18">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-[#B8C9E8] tabular-nums">8,561 / 12,000 Team Members</span>
              <span className="font-bold text-[#00E5FF] tabular-nums">{user.rankProgress}%</span>
            </div>
            <div className="h-2.5 club-progress-track">
              <div
                className="h-full club-progress-fill"
                style={{ width: `${user.rankProgress}%` }}
              />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Rank Benefits + Leaderboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Rank Benefits"
          icon={Diamond}
          className="xl:col-span-5"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <ul className="space-y-3 text-sm text-[#E2EEFF] flex-1">
              {[
                'Higher Commission Rates',
                'Special Rank Bonus',
                'Priority Support',
                'Exclusive Benefits',
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <img
              src={ASSETS.trophy}
              alt="CLUB36 Golden Champion Trophy"
              className="w-36 h-36 sm:w-40 sm:h-40 object-contain rounded-xl club-blend-image shrink-0"
              referrerPolicy="no-referrer"
            />
          </div>
        </SectionCard>

        <SectionCard
          title="Rank Achiever Leaderboard"
          icon={Trophy}
          iconClass="text-amber-400"
          className="xl:col-span-7"
          action={
            <Link
              to="/team"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline whitespace-nowrap"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[520px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 px-3">Member ID</th>
                  <th className="py-2 px-3">Rank</th>
                  <th className="py-2 px-3 text-right">Team Members</th>
                  <th className="py-2 pl-3 text-right">Total Earnings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
                {RANK_LEADERBOARD.map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.04]">
                    <td className="py-2.5 pr-3">
                      <span
                        className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold ${
                          row.medal === 'gold'
                            ? 'bg-amber-400 text-[#04113A]'
                            : row.medal === 'silver'
                            ? 'bg-slate-300 text-[#04113A]'
                            : row.medal === 'bronze'
                            ? 'bg-amber-600 text-white'
                            : 'text-[#B8C9E8]'
                        }`}
                      >
                        {row.pos}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-white whitespace-nowrap">{row.id}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[#E2EEFF]">
                        <Crown className="w-3.5 h-3.5 text-amber-400" />
                        {row.rank}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#D6E4FF]">{row.team}</td>
                    <td className="py-2.5 pl-3 text-right font-mono-num font-semibold text-white">{row.earnings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
