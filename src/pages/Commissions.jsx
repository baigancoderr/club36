import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Coins,
  CalendarDays,
  Wallet,
  Gift,
  TrendingUp,
  Crown,
  FileText,
  ArrowRight,
  Info,
  Copy,
  CheckCircle2,
  Star,
  Globe,
  LayoutGrid,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import RangeTabs from '../components/common/RangeTabs';
import StatusBadge from '../components/common/StatusBadge';
import GlowAreaChart from '../components/common/GlowAreaChart';
import { useApp } from '../context/AppContext';
import {
  COMMISSIONS_SERIES,
  COMMISSION_BREAKDOWN,
  COMMISSION_ROWS,
  ASSETS,
} from '../data/mockData';

const TYPES = ['All', 'Direct Income', 'Tier Commission', 'Matrix Income', 'Rank Income', 'Global Club'];

function TypeIcon({ type }) {
  if (type.includes('Direct')) return <Crown className="w-4 h-4 text-amber-400" />;
  if (type.includes('Tier')) return <Coins className="w-4 h-4 text-[#00D9F5]" />;
  if (type.includes('Matrix')) return <LayoutGrid className="w-4 h-4 text-[#38BDF8]" />;
  if (type.includes('Rank')) return <Star className="w-4 h-4 text-[#FACC15]" />;
  return <Globe className="w-4 h-4 text-[#C084FC]" />;
}

export default function Commissions() {
  const { copyText } = useApp();
  const [range, setRange] = useState('7D');
  const [typeFilter, setTypeFilter] = useState('All');

  const rows =
    typeFilter === 'All'
      ? COMMISSION_ROWS
      : COMMISSION_ROWS.filter((r) => r.type === typeFilter);

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Commi"
        titleAccent="ssions"
        subtitle="Track and manage your earnings from CLUB36."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Coins}
          label="Total Commissions"
          value="$1,248.50"
          trend="+12.5%"
          variant="cyan"
        />
        <StatCard
          icon={CalendarDays}
          label="This Month"
          value="$362.80"
          trend="+14.8%"
          variant="purple"
        />
        <StatCard
          imgSrc={ASSETS.wallet3d}
          imgAlt="Pending Commissions"
          label="Pending Commissions"
          value="$87.20"
          trend="+5.2%"
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.giftBox}
          imgAlt="Available Balance"
          label="Available Balance"
          value="$1,161.30"
          trend="+13.9%"
          variant="purple"
        />
      </div>

      {/* Row 2: Earnings Overview + Commission Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Earnings Overview"
          icon={TrendingUp}
          className="xl:col-span-8"
          action={<RangeTabs value={range} onChange={setRange} />}
        >
          <GlowAreaChart
            data={COMMISSIONS_SERIES[range]}
            dataKey="value"
            prefix="$"
            height={235}
            gradientId="commFill"
            lineId="commLine"
          />
        </SectionCard>

        <SectionCard
          title="Commission Breakdown"
          icon={Crown}
          iconClass="text-amber-400"
          className="xl:col-span-4"
        >
          <div className="flex flex-col sm:flex-row xl:flex-row items-center justify-between gap-4 my-auto">
            <div className="relative w-40 h-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={COMMISSION_BREAKDOWN}
                    dataKey="amount"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {COMMISSION_BREAKDOWN.map((item) => (
                      <Cell key={item.name} fill={item.color} />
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
                <span className="font-display font-bold text-base text-white tabular-nums">
                  $1,248.50
                </span>
                <span className="text-[11px] text-[#B8C9E8]">Total</span>
              </div>
            </div>

            <div className="w-full space-y-2 text-xs">
              {COMMISSION_BREAKDOWN.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[#D6E4FF] truncate">{item.name}</span>
                  </div>
                  <span className="font-semibold text-white tabular-nums shrink-0">
                    ${item.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Recent Commission Transactions + Commission Rules */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Recent Commission Transactions"
          icon={FileText}
          className="xl:col-span-8"
          action={
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline whitespace-nowrap"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          {/* Type Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  typeFilter === t
                    ? 'bg-gradient-to-r from-[#00D9F5] to-[#087BFF] text-[#020B2E]'
                    : 'bg-[#04123D] border border-[#00A0FF]/35 text-[#B8C9E8] hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[580px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2 pr-3">Date &amp; Time</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Amount</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Transaction Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.04]">
                    <td className="py-2.5 pr-3 text-[#B8C9E8] whitespace-nowrap">{row.date}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2 text-white font-medium whitespace-nowrap">
                        <TypeIcon type={row.type} />
                        <span>{row.type}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono-num font-semibold text-emerald-400 whitespace-nowrap">
                      +${row.amount.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => copyText(row.hash, `Hash ${row.hash} copied.`)}
                        className="inline-flex items-center gap-1.5 font-mono-num text-[#D6E4FF] hover:text-[#00D9F5] transition-colors cursor-pointer"
                      >
                        <span>{row.hash}</span>
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Commission Rules"
          icon={Info}
          className="xl:col-span-4"
        >
          <ul className="space-y-3 text-sm text-[#D6E4FF] flex-1">
            {[
              'Direct Referral: $17 (47.22%)',
              'Tier 2 to Tier 15: $8 (22.22%)',
              'Single Leg Matrix: $4 (11.11%)',
              'Rank Achiever: $2 (5.56%)',
              'Global Club: $5 (13.89%)',
            ].map((rule) => (
              <li key={rule} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="tabular-nums">{rule}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 px-4 py-3 rounded-xl bg-gradient-to-r from-[#087BFF]/30 to-[#7829FF]/35 border border-[#00A0FF]/45 flex items-center justify-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
            <span className="font-display font-bold text-sm text-white tabular-nums">
              Total Registration: $36 USDT
            </span>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
