import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Star,
  Network,
  Trophy,
  Link2,
  Copy,
  TrendingUp,
  ArrowRight,
  Send,
  MessageCircle,
  Share2,
  UserCheck,
  ChevronDown,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import RangeTabs from '../components/common/RangeTabs';
import StatusBadge from '../components/common/StatusBadge';
import GlowAreaChart from '../components/common/GlowAreaChart';
import { ReferralPeopleGraphic } from '../components/common/Icons';
import { useApp } from '../context/AppContext';
import { REFERRAL_GROWTH, REFERRAL_ROWS, ASSETS } from '../data/mockData';

const TREE_COUNTS = {
  'Level 1': [12, 8, 6, 4, 3],
  'Level 2': [24, 19, 15, 11, 9],
  'Level 3': [42, 36, 28, 22, 18],
};

export default function MyReferrals() {
  const { user, copyText, showToast } = useApp();
  const [range, setRange] = useState('7D');
  const [treeLevel, setTreeLevel] = useState('Level 1');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredRows =
    statusFilter === 'All'
      ? REFERRAL_ROWS
      : REFERRAL_ROWS.filter((r) => r.status === statusFilter);

  const shareVia = (platform) => {
    copyText(
      user.referralLink,
      `Referral link copied — ready to share on ${platform}.`
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="My"
        titleAccent="Referrals"
        subtitle="Track and manage your referral network."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Referrals"
          value="24"
          trend="+8.3%"
          variant="cyan"
        />
        <StatCard
          icon={Star}
          label="Active Referrals"
          value="22"
          trend="+10.0%"
          variant="purple"
        />
        <StatCard
          icon={Network}
          label="Total Team Members"
          value="8,561"
          trend="+15.7%"
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.trophy}
          imgAlt="Referral Income"
          label="Referral Income"
          value="$408.50"
          trend="+12.5%"
          variant="purple"
        />
      </div>

      {/* Row 2: Referral Link + Referral Tree */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Your Referral Link"
          subtitle="Share this link to invite new members to CLUB36"
          icon={Link2}
          className="xl:col-span-6"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <div className="w-full flex-1 space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={user.referralLink}
                  className="club-input flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono-num"
                />
                <button
                  type="button"
                  onClick={() => copyText(user.referralLink, 'Referral link copied!')}
                  className="club-btn-copy inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  Copy
                </button>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => shareVia('Telegram')}
                  aria-label="Share on Telegram"
                  className="w-10 h-10 rounded-full bg-[#0284C7] hover:brightness-110 text-white flex items-center justify-center transition-all cursor-pointer shadow-[0_0_12px_rgba(2,132,199,0.5)]"
                >
                  <Send className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shareVia('WhatsApp')}
                  aria-label="Share on WhatsApp"
                  className="w-10 h-10 rounded-full bg-emerald-600 hover:brightness-110 text-white flex items-center justify-center transition-all cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.45)]"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shareVia('X')}
                  aria-label="Share on X"
                  className="w-10 h-10 rounded-full bg-[#0F172A] border border-white/30 hover:border-white text-white flex items-center justify-center transition-all cursor-pointer text-xs font-bold"
                >
                  X
                </button>
                <button
                  type="button"
                  onClick={() => {
                    copyText(user.referralLink, 'Direct invite URL copied.');
                  }}
                  aria-label="Copy invite link"
                  className="w-10 h-10 rounded-full bg-[#1E3A8A]/70 border border-[#00A0FF]/45 hover:border-[#00D9F5] text-white flex items-center justify-center transition-all cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <span className="text-xs text-[#9BB4DC] ml-1">
                  Inactive Referrals: <strong className="text-white tabular-nums">2</strong>
                </span>
              </div>
            </div>

            <div className="shrink-0 hidden sm:block">
              <ReferralPeopleGraphic />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Your Referral Tree"
          icon={Network}
          className="xl:col-span-6 relative overflow-hidden"
          action={
            <div className="relative">
              <select
                value={treeLevel}
                onChange={(e) => {
                  setTreeLevel(e.target.value);
                  showToast(`Viewing ${e.target.value} referral nodes.`, 'info');
                }}
                className="appearance-none club-input pl-3 pr-8 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <option value="Level 1">Level 1</option>
                <option value="Level 2">Level 2</option>
                <option value="Level 3">Level 3</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#00D9F5] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          }
        >
          <div className="relative rounded-xl overflow-hidden py-4 px-2 flex flex-col items-center justify-center">
            <img
              src={ASSETS.worldMap}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
              referrerPolicy="no-referrer"
            />
            <div className="relative z-10 flex flex-col items-center w-full">
              {/* Root node */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00D9F5] to-[#1D4ED8] border-2 border-white shadow-[0_0_20px_rgba(0,217,245,0.6)] flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-white" />
                </div>
                <span className="font-display font-bold text-sm text-white mt-1.5">You</span>
                <span className="text-[11px] text-[#9BB4DC] font-mono-num">{user.memberId}</span>
              </div>

              {/* Connector lines */}
              <div className="w-px h-4 bg-[#00D9F5]/65" />
              <div className="w-[78%] h-px bg-gradient-to-r from-[#00D9F5]/20 via-[#00D9F5]/80 to-[#00D9F5]/20" />

              {/* Child nodes */}
              <div className="grid grid-cols-5 gap-2 w-full mt-0">
                {TREE_COUNTS[treeLevel].map((count, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="w-px h-3 bg-[#00D9F5]/60" />
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#2563EB] border border-cyan-200/80 shadow-[0_0_14px_rgba(0,217,245,0.45)] flex items-center justify-center">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-display font-bold text-xs text-white mt-1.5 tabular-nums">
                      {count}
                    </span>
                    <span className="text-[10px] text-[#9BB4DC]">Members</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Referral Growth Chart + Recent Referrals Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Referral Growth"
          icon={TrendingUp}
          className="xl:col-span-6"
          action={<RangeTabs value={range} onChange={setRange} />}
        >
          <GlowAreaChart
            data={REFERRAL_GROWTH[range]}
            dataKey="count"
            prefix=""
            suffix=" Referrals"
            height={230}
            gradientId="refGrowthFill"
            lineId="refGrowthLine"
          />
        </SectionCard>

        <SectionCard
          title="Recent Referrals"
          icon={Users}
          className="xl:col-span-6"
          action={
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-full bg-[#030F36] border border-[#00A0FF]/35">
                {['All', 'Active', 'Inactive'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                      statusFilter === tab
                        ? 'bg-[#00D9F5] text-[#020B2E]'
                        : 'text-[#B8C9E8] hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <Link
                to="/team"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline whitespace-nowrap"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          }
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[460px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2 pr-3">Member ID</th>
                  <th className="py-2 px-3">Registration Date</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs">
                {filteredRows.slice(0, 6).map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-2.5 pr-3 font-mono-num text-white whitespace-nowrap">
                      {row.memberId}
                    </td>
                    <td className="py-2.5 px-3 text-[#B8C9E8] whitespace-nowrap">{row.date}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-2.5 pl-3 text-right text-[#D6E4FF] font-medium whitespace-nowrap">
                      {row.level}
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
