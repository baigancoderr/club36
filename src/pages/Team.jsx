import { useState } from 'react';
import {
  Users,
  UserCheck,
  Network,
  Star,
  BarChart3,
  Trophy,
  TrendingUp,
  UserPlus,
  Clock,
  ArrowRight,
  List,
  GitBranch,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { useApp } from '../context/AppContext';
import {
  TEAM_DISTRIBUTION,
  TEAM_BRANCHES,
  TEAM_ROWS,
  ASSETS,
} from '../data/mockData';

export default function Team() {
  const { user } = useApp();
  const [viewMode, setViewMode] = useState('tree');

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="My"
        titleAccent="Team"
        subtitle="Your extended team and network performance."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Team Members"
          value="8,561"
          trend="+15.7%"
          variant="cyan"
        />
        <StatCard
          icon={UserCheck}
          label="Active Members"
          value="8,342"
          trend="+14.9%"
          variant="purple"
        />
        <StatCard
          icon={Network}
          label="Direct Team"
          value="4,273"
          trend="+12.6%"
          variant="cyan"
        />
        <StatCard
          icon={Star}
          label="Total Levels"
          value="20"
          trend="+0.0%"
          variant="purple"
        />
      </div>

      {/* Row 2: Team Structure + Team Overview Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Team Structure"
          icon={Network}
          className="xl:col-span-8"
          action={
            <div className="inline-flex items-center p-1 rounded-full bg-[#030F36] border border-[#00A0FF]/40">
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'tree'
                    ? 'bg-gradient-to-r from-[#00D9F5] to-[#087BFF] text-[#020B2E]'
                    : 'text-[#B8C9E8] hover:text-white'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                Tree View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-gradient-to-r from-[#00D9F5] to-[#087BFF] text-[#020B2E]'
                    : 'text-[#B8C9E8] hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List View
              </button>
            </div>
          }
        >
          {viewMode === 'tree' ? (
            <div className="relative rounded-xl overflow-hidden py-4 px-2 flex flex-col items-center">
              <img
                src={ASSETS.worldMap}
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                referrerPolicy="no-referrer"
              />
              <div className="relative z-10 w-full flex flex-col items-center">
                {/* Root You Pill */}
                <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#062064]/95 border border-[#00D9F5]/80 shadow-[0_0_22px_rgba(0,217,245,0.4)]">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E5FF] to-[#2563EB] flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-base text-white leading-tight">You</p>
                    <p className="text-[11px] font-mono-num text-[#B8C9E8]">{user.memberId}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#7829FF] text-white ml-1">
                    Level 1
                  </span>
                </div>

                <div className="w-px h-5 bg-[#00D9F5]/70" />
                <div className="hidden sm:block w-[84%] h-px bg-gradient-to-r from-[#00D9F5]/20 via-[#00D9F5]/80 to-[#D51CFF]/40" />

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full mt-2 sm:mt-0">
                  {TEAM_BRANCHES.map((branch) => (
                    <div key={branch.id} className="flex flex-col items-center">
                      <div className="hidden sm:block w-px h-3 bg-[#00D9F5]/65" />
                      <div className="w-full px-2.5 py-2 rounded-2xl bg-[#081F5B]/90 border border-[#7829FF]/60 flex items-center gap-2 justify-center shadow-[0_0_12px_rgba(120,41,255,0.28)]">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#2563EB] flex items-center justify-center shrink-0">
                          <Users className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-bold text-xs text-white tabular-nums leading-tight">
                            {branch.count.toLocaleString()}
                          </p>
                          <p className="text-[10px] text-[#9BB4DC]">Members</p>
                        </div>
                      </div>
                      <div className="w-px h-3 bg-[#00D9F5]/45" />
                      <div className="flex items-center gap-1.5">
                        {[0, 1, 2].map((leaf) => (
                          <div
                            key={leaf}
                            className="w-6 h-6 rounded-full bg-gradient-to-br from-[#00D9F5] to-[#1D4ED8] border border-cyan-200/70 flex items-center justify-center"
                          >
                            <Users className="w-3 h-3 text-white" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full min-w-[480px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                    <th className="py-2 pr-3">Branch Lead</th>
                    <th className="py-2 px-3">Total Members</th>
                    <th className="py-2 px-3">Active Members</th>
                    <th className="py-2 pl-3 text-right">Active Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#00A0FF]/15 text-sm">
                  {TEAM_BRANCHES.map((branch) => (
                    <tr key={branch.id} className="hover:bg-white/[0.04]">
                      <td className="py-3 pr-3 font-mono-num text-xs text-white">{branch.handle}</td>
                      <td className="py-3 px-3 tabular-nums text-[#D6E4FF]">{branch.count.toLocaleString()}</td>
                      <td className="py-3 px-3 tabular-nums text-emerald-300">{branch.active.toLocaleString()}</td>
                      <td className="py-3 pl-3 text-right tabular-nums font-semibold text-[#00D9F5]">
                        {((branch.active / branch.count) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Team Overview"
          icon={BarChart3}
          className="xl:col-span-4"
        >
          <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-5 my-auto">
            <div className="relative w-44 h-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={TEAM_DISTRIBUTION}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={2.5}
                    stroke="none"
                  >
                    {TEAM_DISTRIBUTION.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [val.toLocaleString() + ' Members', name]}
                    contentStyle={{
                      background: '#04113A',
                      border: '1px solid rgba(0,217,245,0.6)',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="font-display font-bold text-2xl text-white tabular-nums leading-none">
                  8,561
                </span>
                <span className="text-[11px] text-[#B8C9E8] mt-1">Total Team</span>
              </div>
            </div>

            <div className="w-full space-y-2.5">
              {TEAM_DISTRIBUTION.map((item) => (
                <div
                  key={item.name}
                  className="px-3 py-2 rounded-xl bg-[#041442]/80 border border-[#00A0FF]/22"
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span className="flex items-center gap-2 font-semibold text-white whitespace-nowrap">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: item.color,
                          boxShadow: `0 0 8px ${item.color}`,
                        }}
                      />
                      {item.name}
                    </span>
                    <span className="text-[11px] text-[#D6E4FF] tabular-nums whitespace-nowrap">
                      <strong className="text-white">{item.count.toLocaleString()}</strong> ·{' '}
                      <span style={{ color: item.color }} className="font-semibold">
                        {item.pct}%
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#020B2E]/90 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, item.pct * 3.1)}%`,
                        backgroundColor: item.color,
                        boxShadow: `0 0 8px ${item.color}`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Team Performance + Recent Team Members */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Team Performance"
          icon={Trophy}
          iconClass="text-amber-400"
          className="xl:col-span-7"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-auto">
            <div className="rounded-xl p-3.5 bg-[#051B54]/85 border border-[#00D9F5]/40">
              <div className="flex items-center gap-2 text-xs text-[#00D9F5] font-semibold">
                <Users className="w-4 h-4 shrink-0" />
                <span>New Members</span>
              </div>
              <p className="font-display font-bold text-2xl text-white mt-2 tabular-nums">+342</p>
              <p className="text-[11px] text-emerald-400 font-semibold mt-1 tabular-nums">↑ +18.2%</p>
            </div>
            <div className="rounded-xl p-3.5 bg-[#1B1658]/85 border border-[#C026FF]/45">
              <div className="flex items-center gap-2 text-xs text-[#E879F9] font-semibold">
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>Team Growth</span>
              </div>
              <p className="font-display font-bold text-2xl text-white mt-2 tabular-nums">+15.7%</p>
              <p className="text-[11px] text-[#B8C9E8] mt-1">Compared to last month</p>
            </div>
            <div className="rounded-xl p-3.5 bg-[#051B54]/85 border border-[#00D9F5]/40">
              <div className="flex items-center gap-2 text-xs text-[#00D9F5] font-semibold">
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Referral Income</span>
              </div>
              <p className="font-display font-bold text-2xl text-white mt-2 tabular-nums">$408.50</p>
              <p className="text-[11px] text-emerald-400 font-semibold mt-1 tabular-nums">↑ +12.5%</p>
            </div>
            <div className="rounded-xl p-3.5 bg-[#1B1658]/85 border border-[#C026FF]/45">
              <div className="flex items-center gap-2 text-xs text-[#E879F9] font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Active Rate</span>
              </div>
              <p className="font-display font-bold text-2xl text-white mt-2 tabular-nums">97.6%</p>
              <p className="text-[11px] text-emerald-400 font-semibold mt-1 tabular-nums">↑ +1.2%</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Team Members"
          icon={Clock}
          className="xl:col-span-5"
          action={
            <Link
              to="/referrals"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline whitespace-nowrap"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[400px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2 pr-3">Member ID</th>
                  <th className="py-2 px-3">Join Date</th>
                  <th className="py-2 px-3">Level</th>
                  <th className="py-2 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs">
                {TEAM_ROWS.slice(0, 5).map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.04]">
                    <td className="py-2.5 pr-3 font-mono-num text-white whitespace-nowrap">{row.memberId}</td>
                    <td className="py-2.5 px-3 text-[#B8C9E8] whitespace-nowrap">{row.date}</td>
                    <td className="py-2.5 px-3 text-[#D6E4FF] whitespace-nowrap">{row.level}</td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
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
