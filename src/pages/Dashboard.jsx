import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Network,
  UsersRound,
  Wallet,
  TrendingUp,
  PieChart as PieChartIcon,
  Link2,
  Copy,
  Info,
  Crown,
  Globe,
  Star,
  Zap,
  ArrowRight,
  UserPlus,
  Coins,
  RefreshCw,
  LayoutGrid,
  CheckCircle2,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import RangeTabs from '../components/common/RangeTabs';
import StatusBadge from '../components/common/StatusBadge';
import GlowAreaChart from '../components/common/GlowAreaChart';
import { RankShield } from '../components/common/Icons';
import { useApp } from '../context/AppContext';
import {
  INCOME_SERIES,
  INCOME_BREAKDOWN,
  RECENT_ACTIVITY,
  ASSETS,
} from '../data/mockData';

function ActivityIcon({ type }) {
  if (type === 'user') return <UserPlus className="w-4 h-4 text-[#00D9F5]" />;
  if (type === 'coins') return <Coins className="w-4 h-4 text-amber-400" />;
  if (type === 'globe') return <Globe className="w-4 h-4 text-[#38BDF8]" />;
  if (type === 'grid') return <LayoutGrid className="w-4 h-4 text-[#C084FC]" />;
  return <RefreshCw className="w-4 h-4 text-[#A78BFA]" />;
}

export default function Dashboard() {
  const { user, copyText } = useApp();
  const [range, setRange] = useState('7D');

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Dashboard"
        titleAccent="Overview"
        subtitle="Track your CLUB36 community, activity and progress."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Registrations"
          value="1,284"
          trend="+12.5%"
          variant="cyan"
        />
        <StatCard
          icon={Network}
          label="Direct Referrals"
          value="24"
          trend="+8.3%"
          variant="purple"
        />
        <StatCard
          icon={UsersRound}
          label="Team Members"
          value="8,561"
          trend="+15.7%"
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.wallet3d}
          imgAlt="Available Balance Wallet"
          label="Available Balance"
          value={user.walletBalance.toFixed(2)}
          subValue="USDT"
          variant="purple"
        />
      </div>

      {/* Row 2: Income Overview + Income Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Income Overview"
          icon={TrendingUp}
          className="xl:col-span-8"
          action={<RangeTabs value={range} onChange={setRange} />}
        >
          <GlowAreaChart
            data={INCOME_SERIES[range]}
            dataKey="income"
            prefix="$"
            height={235}
            gradientId="dashIncomeFill"
            lineId="dashIncomeLine"
          />
        </SectionCard>

        <SectionCard
          title="Income Breakdown"
          icon={PieChartIcon}
          className="xl:col-span-4"
        >
          <div className="flex flex-col sm:flex-row xl:flex-row items-center justify-between gap-4 my-auto">
            <div className="relative w-44 h-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={INCOME_BREAKDOWN}
                    dataKey="amount"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {INCOME_BREAKDOWN.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val) => [`$${val.toFixed(2)}`, 'Amount']}
                    contentStyle={{
                      background: '#04113A',
                      border: '1px solid rgba(0,217,245,0.5)',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-display font-bold text-lg text-white tabular-nums">
                  ${user.walletBalance.toFixed(2)}
                </span>
                <span className="text-[11px] text-[#B8C9E8]">Total</span>
              </div>
            </div>

            <div className="w-full space-y-2.5">
              {INCOME_BREAKDOWN.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[#D6E4FF] truncate">{item.name}</span>
                  </div>
                  <span className="font-semibold text-white tabular-nums shrink-0">
                    {item.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Referral Link + Rank & Achievement + Global Club Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Referral Link"
          icon={Link2}
          className="xl:col-span-4"
        >
          <div className="flex items-center gap-2 mt-1">
            <input
              type="text"
              readOnly
              value={user.referralLink}
              className="club-input flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm font-mono-num text-[#E2EEFF]"
            />
            <button
              type="button"
              onClick={() => copyText(user.referralLink, 'Referral link copied!')}
              className="club-btn-copy inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              Copy
            </button>
          </div>
          <p className="flex items-center gap-2 text-xs text-[#B8C9E8] mt-3.5">
            <Info className="w-4 h-4 text-[#00D9F5] shrink-0" />
            <span>Share your referral link and grow your team!</span>
          </p>
        </SectionCard>

        <SectionCard
          title="Rank & Achievement"
          icon={Crown}
          iconClass="text-amber-400"
          className="xl:col-span-4"
        >
          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <RankShield variant="gold" size={64} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 text-sm sm:text-base font-display font-bold">
                <span className="text-white">{user.currentRank}</span>
                <span className="text-[#00D9F5]">»</span>
                <span className="text-[#E2EEFF]">{user.nextRank}</span>
              </div>
              <div className="flex items-center gap-2.5 mt-2">
                <div className="flex-1 h-2.5 club-progress-track">
                  <div
                    className="h-full club-progress-fill"
                    style={{ width: `${user.rankProgress}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-white tabular-nums shrink-0">
                  {user.rankProgress}%
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#B8C9E8] mt-2.5">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <strong className="text-white tabular-nums">24</strong> Direct Referrals
                </span>
                <span className="text-[#4E6FA8]">|</span>
                <span className="tabular-nums">
                  <strong className="text-white">8,561</strong> Team Members
                </span>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Global Club Progress"
          icon={Globe}
          className="md:col-span-2 xl:col-span-4 relative overflow-hidden"
          action={
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/60 text-amber-300 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              Star Club
            </span>
          }
        >
          <div className="relative rounded-xl overflow-hidden flex-1 min-h-[82px] flex items-center justify-center">
            <img
              src={ASSETS.worldMap}
              alt="Global network preview"
              className="absolute inset-0 w-full h-full object-cover opacity-40"
              referrerPolicy="no-referrer"
            />
            <div className="relative z-10 flex items-center justify-center gap-6 sm:gap-8 py-2">
              {[0, 1, 2].map((col) => (
                <div key={col} className="flex flex-col items-center gap-2 relative">
                  {[0, 1, 2].map((row) => (
                    <div
                      key={row}
                      className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00D9F5] to-[#1D4ED8] border border-cyan-200/80 shadow-[0_0_12px_rgba(0,217,245,0.55)] flex items-center justify-center"
                    >
                      <Users className="w-3.5 h-3.5 text-white" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 4: Recent Activity Table */}
      <SectionCard
        title="Recent Activity"
        icon={Zap}
        iconClass="text-amber-400"
        action={
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline whitespace-nowrap"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 px-4">Member / Details</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 pl-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00A0FF]/15 text-sm">
              {RECENT_ACTIVITY.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-white/[0.04] transition-colors"
                >
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5 font-medium text-white whitespace-nowrap">
                      <ActivityIcon type={row.iconType} />
                      <span>{row.type}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono-num text-xs text-[#D6E4FF] whitespace-nowrap">
                    {row.member}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#B8C9E8] whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-3 pl-4 text-right font-mono-num font-semibold text-white whitespace-nowrap">
                    {row.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
