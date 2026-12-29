import { useState, useMemo } from 'react';
import {
  RefreshCw,
  Coins,
  TrendingUp,
  Trophy,
  Calendar,
  ExternalLink,
  ArrowDownLeft,
  ArrowUpRight,
  Info,
  ShieldCheck,
  Gift,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';

const FILTER_TABS = [
  'All',
  'Deposit',
  'Withdrawal',
  'Commission',
  'Re-entry',
  'Referral Bonus',
  'Other',
];

const PAGE_SIZE = 7;

function TxTypeIcon({ type }) {
  if (type === 'Commission') return <Trophy className="w-4 h-4 text-[#C084FC]" />;
  if (type === 'Withdrawal') return <ArrowUpRight className="w-4 h-4 text-[#00D9F5]" />;
  if (type === 'Re-entry') return <RefreshCw className="w-4 h-4 text-emerald-400" />;
  if (type === 'Deposit') return <Coins className="w-4 h-4 text-amber-400" />;
  if (type === 'Referral Bonus') return <Gift className="w-4 h-4 text-[#E879F9]" />;
  return <ArrowDownLeft className="w-4 h-4 text-[#38BDF8]" />;
}

export default function Transactions() {
  const { transactions, copyText } = useApp();
  const [filter, setFilter] = useState('All');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (filter === 'All') return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Trans"
        titleAccent="actions"
        subtitle="View your complete transaction history."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={RefreshCw}
          label="Total Transactions"
          value={String(118 + transactions.length)}
          trend="+12.5%"
          variant="cyan"
        />
        <StatCard
          icon={Coins}
          label="Total Deposits"
          value="$1,250.00"
          trend="+15.7%"
          variant="purple"
          iconColor="#FACC15"
        />
        <StatCard
          icon={TrendingUp}
          label="Total Withdrawals"
          value="$845.00"
          trend="+8.3%"
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.trophy}
          imgAlt="Net Balance Change"
          label="Net Balance Change"
          value="+$405.00"
          variant="purple"
        />
      </div>

      {/* Filter Bar */}
      <div className="club-card p-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setFilter(tab);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#00D9F5] to-[#087BFF] text-[#020B2E] shadow-[0_0_14px_rgba(0,217,245,0.45)]'
                    : 'bg-[#04123D] border border-[#00A0FF]/35 text-[#C8D8F5] hover:text-white'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative self-start lg:self-auto shrink-0">
          <Calendar className="w-4 h-4 text-[#00D9F5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="appearance-none club-input pl-9 pr-8 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <option value="Last 7 Days">Last 7 Days</option>
            <option value="Last 30 Days">Last 30 Days</option>
            <option value="Last 90 Days">Last 90 Days</option>
            <option value="All Time">All Time</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#B8C9E8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Full-width Transaction History Table */}
      <SectionCard>
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                <th className="py-2.5 pr-3">Date &amp; Time</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Transaction Hash</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
              {pageRows.length > 0 ? (
                pageRows.map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.04]">
                    <td className="py-3.5 pr-3 text-[#D6E4FF] whitespace-nowrap">{row.date}</td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2 text-white font-medium">
                        <TxTypeIcon type={row.type} />
                        {row.type}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-3 font-mono-num font-semibold whitespace-nowrap ${
                        row.positive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {row.positive ? '+' : '-'}${row.amount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3.5 px-3 font-mono-num text-[#B8C9E8] whitespace-nowrap">
                      {row.hash}
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => copyText(row.hash, `Transaction hash ${row.hash} copied.`)}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#00D9F5] hover:bg-white/10 transition-colors cursor-pointer"
                        title="Copy transaction hash"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#9BB4DC]">
                    No transactions match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 mt-2 border-t border-[#00A0FF]/20 text-xs text-[#B8C9E8]">
            <span className="tabular-nums">
              Page {safePage} of {totalPages} ({filtered.length} records)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-[#00A0FF]/35 text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-[#00A0FF]/35 text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Bottom Info Banner */}
      <div className="club-card px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs sm:text-sm text-[#D6E4FF]">
          <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
          <span>
            All transactions shown here are frontend demonstration records for CLUB36 transparency preview.
          </span>
        </div>
        <ShieldCheck className="w-6 h-6 text-[#00D9F5] shrink-0" />
      </div>
    </div>
  );
}
