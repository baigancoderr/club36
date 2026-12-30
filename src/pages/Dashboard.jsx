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
import StatusBadge from '../components/common/StatusBadge';
import { RankShield } from '../components/common/Icons';
import { useApp } from '../context/AppContext';
import {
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
  const {
    user,
    walletConnected,
    isCorrectNetwork,
    contractData,
    chainDataLoading,
    pendingAction,
    recentOnchainTransactions,
    refreshCurrentContractData,
    processStarClubAutoEntries,
    connectWallet,
    registerMember,
    copyText,
  } = useApp();
  const [sponsor, setSponsor] = useState(
    () => new URLSearchParams(window.location.search).get('sponsor') || ''
  );
  const overview = contractData?.overview;
  const currentClub = contractData?.clubs.find((club) => club.clubId === overview?.currentClub);
  const starClubEntry = Number(contractData?.clubs.find((club) => club.clubId === 1)?.entry ?? 0);
  const starClubQueuePending =
    Boolean(overview?.isRegistered) &&
    overview.currentClub === 0 &&
    (contractData?.platformTotals?.club1AutoEntryCursor ?? 0) < overview.seniorityNumber;
  const globalClubPool = contractData?.platformTotals?.globalClubPool ?? 0;
  const waitingForStarClubEntry = starClubQueuePending && globalClubPool >= starClubEntry;
  const waitingForStarClubFunding = starClubQueuePending && globalClubPool < starClubEntry;
  const incomeBreakdown = [
    { name: 'Direct', amount: overview?.directIncome ?? 0, color: '#00D9F5' },
    { name: 'Unilevel', amount: overview?.levelIncome ?? 0, color: '#175BFF' },
    {
      name: 'Single Leg + Sharing',
      amount: (overview?.singleLegIncome ?? 0) + (overview?.incomeSharingIncome ?? 0),
      color: '#7829FF',
    },
    { name: 'Rank Pool', amount: overview?.rankIncome ?? 0, color: '#D51CFF' },
    {
      name: 'Global Club',
      amount:
        (overview?.globalClubAutoWithdrawIncome ?? 0) +
        (overview?.globalClub10PercentIncome ?? 0),
      color: '#0095FF',
    },
  ];
  const money = (value) => Number(value || 0).toFixed(2);
  const count = (value) => Number(value || 0).toLocaleString();

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Dashboard"
        titleAccent="Overview"
        subtitle="Track your CLUB36 community, activity and progress."
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={refreshCurrentContractData}
          disabled={!walletConnected || !isCorrectNetwork || chainDataLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#00A0FF]/45 bg-[#061A52]/70 px-4 py-2 text-xs font-semibold text-[#00D9F5] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${chainDataLoading ? 'animate-spin' : ''}`} />
          Refresh on-chain data
        </button>
      </div>

      {walletConnected && isCorrectNetwork && !overview?.isRegistered && (
        <SectionCard title="Register on CLUB36" subtitle="Registration requires 36 USDT and a registered sponsor.">
          <form
            className="flex flex-col sm:flex-row gap-3"
            onSubmit={async (event) => {
              event.preventDefault();
              await registerMember(sponsor);
            }}
          >
            <input
              type="text"
              value={sponsor || contractData?.rootAddress || ''}
              onChange={(event) => setSponsor(event.target.value)}
              placeholder="Registered sponsor wallet address"
              className="club-input flex-1 min-w-0 px-3 py-2.5 text-sm font-mono-num"
            />
            <button
              type="submit"
              disabled={Boolean(pendingAction) || chainDataLoading}
              className="club-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              {pendingAction || 'Approve USDT & Register'}
            </button>
          </form>
          <p className="text-xs text-[#9BB4DC] mt-2">
            Sponsor defaults to the deployed contract root account. You can replace it with a valid referral address.
          </p>
        </SectionCard>
      )}
      {!walletConnected && (
        <SectionCard title="Connect your wallet" subtitle="Connect a BSC-compatible wallet to load verified testnet data.">
          <button type="button" onClick={connectWallet} className="club-btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold">
            Connect Wallet
          </button>
        </SectionCard>
      )}

      {/* Row 1: Wallet and platform contract totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        <StatCard
          icon={Users}
          label="Total Registrations"
          value={count(contractData?.totalMembers)}
          variant="cyan"
        />
        <StatCard
          icon={Network}
          label="Direct Referrals"
          value={count(overview?.directReferralsCount)}
          variant="purple"
        />
        <StatCard
          icon={UsersRound}
          label="Team Members"
          value={count(overview?.totalTeamCount)}
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.wallet3d}
          imgAlt="Available Balance Wallet"
          label="Available Balance"
          value={money(overview?.totalAvailableToWithdraw)}
          subValue="USDT"
          variant="purple"
        />
        <StatCard
          icon={Globe}
          label="Global Club Pool"
          value={money(contractData?.platformTotals?.globalClubPool)}
          subValue="Platform USDT"
          variant="cyan"
        />
        <StatCard
          icon={Coins}
          label="Rank Pool Reserve"
          value={money(contractData?.platformTotals?.poolReserve)}
          subValue="Platform USDT"
          variant="purple"
        />
      </div>

      {/* Row 2: Income Overview + Income Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="On-chain Earnings Breakdown"
          icon={TrendingUp}
          className="xl:col-span-8"
        >
          <div className="space-y-3">
            <p className="text-xs text-[#9BB4DC]">
              Totals read from CLUB36 contracts; historical charting is not available from the deployed contracts alone.
            </p>
            {incomeBreakdown.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-[#D6E4FF]">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <strong className="font-mono-num text-white">${money(item.amount)} USDT</strong>
              </div>
            ))}
          </div>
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
                    data={incomeBreakdown}
                    dataKey="amount"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {incomeBreakdown.map((entry) => (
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
                  ${money(
                    (overview?.totalEarnedCombined ?? 0) +
                    (overview?.globalClubAutoWithdrawIncome ?? 0) +
                    (overview?.globalClub10PercentIncome ?? 0)
                  )}
                </span>
                <span className="text-[11px] text-[#B8C9E8]">Total</span>
              </div>
            </div>

            <div className="w-full space-y-2.5">
              {incomeBreakdown.map((item) => (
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
                  <span className="font-semibold text-white tabular-nums shrink-0">${money(item.amount)}</span>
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
              <p className="text-[11px] text-[#9BB4DC] mt-2">
                Promotion status is computed on-chain; the contract does not expose a percentage.
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#B8C9E8] mt-2.5">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <strong className="text-white tabular-nums">{count(overview?.directReferralsCount)}</strong> Direct Referrals
                </span>
                <span className="text-[#4E6FA8]">|</span>
                <span className="tabular-nums">
                  <strong className="text-white">{count(overview?.totalTeamCount)}</strong> Team Members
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
              {currentClub?.name ||
                (waitingForStarClubEntry
                  ? 'Star Club Pending'
                  : waitingForStarClubFunding
                    ? 'Waiting for Pool'
                    : 'No Club')}
            </span>
          }
        >
          <div className="relative rounded-xl overflow-hidden flex-1 min-h-[82px] flex flex-col items-center justify-center gap-2">
            <p className="font-display font-bold text-2xl text-white">
              {currentClub?.positionCount ?? 0}
            </p>
            <p className="text-xs text-center text-[#B8C9E8]">
              {waitingForStarClubEntry
                ? 'Your Star Club entry awaits FIFO processing from the shared pool.'
                : waitingForStarClubFunding
                  ? `Star Club entry is queued until the shared pool reaches $${starClubEntry.toFixed(2)} USDT.`
                : `Your on-chain position${currentClub?.positionCount === 1 ? '' : 's'} in the current club`}
            </p>
            {waitingForStarClubEntry && (
              <>
                <p className="text-[11px] text-center text-[#9BB4DC]">
                  Permissionless batch: up to 3 entries. Your wallet pays gas; the entry uses the locked club pool.
                </p>
                <button
                  type="button"
                  onClick={processStarClubAutoEntries}
                  disabled={!walletConnected || !isCorrectNetwork || chainDataLoading || Boolean(pendingAction)}
                  className="rounded-lg border border-[#00A0FF]/45 px-3 py-1.5 text-xs font-semibold text-[#00D9F5] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pendingAction || 'Process Star Club entries'}
                </button>
              </>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Row 4: Recent Activity */}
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
        <div className="min-w-0">
          <table className="w-full table-fixed text-left border-collapse">
            <thead>
              <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                <th className="w-[22%] py-2.5 pr-2">Action</th>
                <th className="w-[32%] py-2.5 px-2">Transaction</th>
                <th className="w-[22%] py-2.5 px-2">Date</th>
                <th className="w-[14%] py-2.5 px-2">Status</th>
                <th className="w-[10%] py-2.5 pl-2 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00A0FF]/15 text-sm">
              {recentOnchainTransactions.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.04] transition-colors">
                  <td className="py-3 pr-2">
                    <div className="flex min-w-0 items-center gap-2 font-medium text-white">
                      <ActivityIcon type={row.iconType || (row.label.toLowerCase().includes('register') ? 'user' : 'coins')} />
                      <span>{row.label}</span>
                    </div>
                  </td>
                  <td className="min-w-0 py-3 px-2 font-mono-num text-xs text-[#D6E4FF]">
                    <span className="block truncate" title={row.hash}>
                      {row.hash.slice(0, 10)}…{row.hash.slice(-8)}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-xs text-[#B8C9E8]">
                    <span className="block truncate" title={row.date}>{row.date}</span>
                  </td>
                  <td className="py-3 px-2">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <a
                      href={`https://testnet.bscscan.com/tx/${row.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#00D9F5] hover:underline"
                      aria-label={`View transaction ${row.hash} on BscScan`}
                    >
                      View
                    </a>
                  </td>
                </tr>
              ))}
              {recentOnchainTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-[#9BB4DC]">
                    No confirmed transactions recorded in this session.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
