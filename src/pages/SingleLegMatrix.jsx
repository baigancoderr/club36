import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Network,
  Users,
  Trophy,
  BarChart3,
  TrendingUp,
  Coins,
  UserCheck,
  Zap,
  Info,
  CheckCircle2,
  Rocket,
  Crown,
  ArrowRight,
  Layers,
  Target,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import ProgressRing from '../components/common/ProgressRing';
import { useApp } from '../context/AppContext';
import {
  MATRIX_ACTIVITY,
  MATRIX_LEVEL_DETAILS,
  ASSETS,
} from '../data/mockData';

const LEVELS = [
  { id: 1, label: 'Level 1' },
  { id: 2, label: 'Level 2' },
  { id: 3, label: 'Level 3' },
  { id: 4, label: 'Level 4' },
  { id: 5, label: 'Level 5' },
  { id: 20, label: 'Level 20' },
];

export default function SingleLegMatrix() {
  const { user, copyText } = useApp();
  const [selectedLevel, setSelectedLevel] = useState(1);

  const activeInfo =
    MATRIX_LEVEL_DETAILS.find((l) => l.level === selectedLevel) ||
    MATRIX_LEVEL_DETAILS[0];

  const progressPct = Math.min(
    100,
    Math.round((activeInfo.members / activeInfo.target) * 100)
  );

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Single Leg"
        titleAccent="Matrix"
        subtitle="Grow your single leg matrix up to 20 levels."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Network}
          label="Matrix Levels"
          value="20"
          subValue="Levels"
          variant="cyan"
        />
        <StatCard
          icon={Users}
          label="Total in Matrix"
          value="256"
          subValue="Members"
          trend="+12.3%"
          variant="purple"
        />
        <StatCard
          imgSrc={ASSETS.trophy}
          imgAlt="Matrix Earnings"
          label="Matrix Earnings"
          value="$428.50"
          trend="+15.7%"
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.ultimateCrown}
          imgAlt="Your Position"
          label="Your Position"
          value={`Level ${selectedLevel}`}
          variant="purple"
        />
      </div>

      {/* Row 2: Matrix Overview Tree + Matrix Progress / Earnings Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Matrix Overview"
          icon={Network}
          className="xl:col-span-8 relative overflow-hidden"
        >
          <div className="relative rounded-xl overflow-hidden py-4 px-2 flex flex-col lg:flex-row items-center gap-6">
            <img
              src={ASSETS.worldMap}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
              referrerPolicy="no-referrer"
            />

            {/* Tree Diagram */}
            <div className="relative z-10 flex-1 w-full flex flex-col items-center">
              <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-[#072060]/95 border border-[#00D9F5]/80 shadow-[0_0_24px_rgba(0,217,245,0.42)]">
                <Crown className="w-7 h-7 text-amber-400 shrink-0" />
                <div>
                  <p className="font-display font-bold text-base text-white leading-tight">You</p>
                  <p className="text-[11px] font-mono-num text-[#B8C9E8]">{user.memberId}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#7829FF] text-white">
                  Level {selectedLevel}
                </span>
              </div>

              {/* Tier 1: 3 nodes */}
              <div className="w-px h-4 bg-[#00D9F5]/75" />
              <div className="w-[64%] h-px bg-[#00D9F5]/65" />
              <div className="grid grid-cols-3 gap-6 sm:gap-12 w-[78%]">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className="w-px h-3 bg-[#00D9F5]/70" />
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00E5FF] to-[#2563EB] border border-white/80 shadow-[0_0_12px_rgba(0,217,245,0.55)] flex items-center justify-center">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Tier 2: 6 nodes */}
              <div className="w-[82%] h-px bg-[#00D9F5]/45 mt-3" />
              <div className="grid grid-cols-6 gap-2 sm:gap-4 w-[90%]">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className="w-px h-3 bg-[#00D9F5]/55" />
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#1D4ED8] border border-cyan-200/75 flex items-center justify-center">
                      <Users className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Tier 3: 10 nodes */}
              <div className="w-[94%] h-px bg-[#00D9F5]/35 mt-3" />
              <div className="grid grid-cols-10 gap-1 sm:gap-2 w-full">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className="w-px h-2.5 bg-[#00D9F5]/45" />
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#4F46E5] border border-cyan-200/60 flex items-center justify-center">
                      <Users className="w-3 h-3 text-white" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 px-3 py-1.5 rounded-full bg-[#04113A]/90 border border-[#00A0FF]/35 text-xs text-[#D6E4FF] tabular-nums">
                {activeInfo.label}: <strong className="text-white">{activeInfo.members}</strong> Members ·{' '}
                <strong className="text-emerald-400">{activeInfo.active}</strong> Active ·{' '}
                <strong className="text-[#00D9F5]">{activeInfo.earning}</strong> Earned
              </div>
            </div>

            {/* Interactive Level Selector */}
            <div className="relative z-10 w-full lg:w-36 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {LEVELS.map((lvl) => {
                const active = selectedLevel === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setSelectedLevel(lvl.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#082B78] border border-[#00D9F5] text-white shadow-[0_0_16px_rgba(0,217,245,0.45)]'
                        : 'text-[#B8C9E8] hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${
                        active
                          ? 'border-white bg-[#00D9F5] shadow-[0_0_8px_#00D9F5]'
                          : 'border-[#7D9AC8]'
                      }`}
                    />
                    <span>{lvl.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </SectionCard>

        <div className="xl:col-span-4 flex flex-col gap-4">
          <SectionCard title="Matrix Progress" icon={TrendingUp}>
            <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-5">
              <div className="shrink-0">
                <ProgressRing
                  percentage={selectedLevel === 1 ? 23 : progressPct}
                  size={140}
                  strokeWidth={13}
                  id="matrixRingGrad"
                />
              </div>
              <div className="w-full space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25">
                  <span className="flex items-center gap-2 text-[#B8C9E8]">
                    <Layers className="w-4 h-4 text-[#00D9F5] shrink-0" />
                    Current Level
                  </span>
                  <span className="font-bold text-white tabular-nums whitespace-nowrap">
                    {selectedLevel} / 20
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25">
                  <span className="flex items-center gap-2 text-[#B8C9E8]">
                    <Users className="w-4 h-4 text-[#00D9F5] shrink-0" />
                    Total Members
                  </span>
                  <span className="font-bold text-white tabular-nums whitespace-nowrap">
                    256
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#041442]/80 border border-[#C026FF]/30">
                  <span className="flex items-center gap-2 text-[#B8C9E8]">
                    <Target className="w-4 h-4 text-[#E879F9] shrink-0" />
                    Next Target
                  </span>
                  <span className="font-bold text-white tabular-nums whitespace-nowrap">
                    {activeInfo.target.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-[#00A0FF]/18">
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="text-[#B8C9E8]">Level Completion</span>
                <span className="font-bold text-[#00E5FF] tabular-nums">
                  {selectedLevel === 1 ? 23 : progressPct}%
                </span>
              </div>
              <div className="h-2.5 club-progress-track">
                <div
                  className="h-full club-progress-fill"
                  style={{ width: `${selectedLevel === 1 ? 23 : progressPct}%` }}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Earnings Breakdown" icon={Coins}>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#D6E4FF] text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00D9F5]" />
                  Direct Matrix Income
                </span>
                <span className="font-mono-num font-semibold text-white">$124.50</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#D6E4FF] text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C026FF]" />
                  Upgraded Matrix Income
                </span>
                <span className="font-mono-num font-semibold text-white">$304.00</span>
              </div>
              <div className="mt-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#087BFF]/30 to-[#7829FF]/30 border border-[#00A0FF]/45 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Total Matrix Earnings</span>
                <span className="font-mono-num font-bold text-[#00F0FF]">$428.50</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Row 3: My Matrix Details + Recent Activity + Matrix Rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard title="My Matrix Details" icon={UserCheck} className="xl:col-span-4">
          <div className="space-y-3 text-sm divide-y divide-[#00A0FF]/15">
            <div className="flex items-center justify-between pb-2.5">
              <span className="flex items-center gap-2 text-[#B8C9E8]">
                <Trophy className="w-4 h-4 text-amber-400" /> Matrix Position
              </span>
              <span className="font-bold text-white">Level {selectedLevel}</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="flex items-center gap-2 text-[#B8C9E8]">
                <Users className="w-4 h-4 text-[#00D9F5]" /> Total Downline
              </span>
              <span className="font-bold text-white tabular-nums">256 Members</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="flex items-center gap-2 text-[#B8C9E8]">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Active Members
              </span>
              <span className="font-bold text-white tabular-nums">242 Members</span>
            </div>
            <div className="flex items-center justify-between pt-2.5">
              <span className="flex items-center gap-2 text-[#B8C9E8]">
                <Coins className="w-4 h-4 text-amber-400" /> Total Earnings
              </span>
              <span className="font-mono-num font-bold text-[#00F0FF]">$428.50</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Activity"
          icon={Zap}
          iconClass="text-amber-400"
          className="xl:col-span-4"
          action={
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="space-y-2.5">
            {MATRIX_ACTIVITY.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#00A0FF]/12 last:border-b-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-white font-medium truncate">{a.label}</span>
                </div>
                <span className="text-[#9BB4DC] whitespace-nowrap shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Matrix Rules" icon={Info} className="md:col-span-2 xl:col-span-4">
          <ul className="space-y-2.5 text-xs sm:text-sm text-[#D6E4FF] flex-1">
            {[
              'Single Leg Matrix with 20 Levels',
              'Automatic Placement',
              'Unlimited Downline',
              'Earn from Your Single Leg',
            ].map((rule) => (
              <li key={rule} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => copyText(user.referralLink, 'Invite link copied to grow your matrix!')}
            className="club-btn-primary mt-4 w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            Grow Your Matrix Now →
          </button>
        </SectionCard>
      </div>
    </div>
  );
}
