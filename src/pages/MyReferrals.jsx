import { Users, Network, Link2, Copy, Info, UserCheck } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { useApp } from '../context/AppContext';

export default function MyReferrals() {
  const { user, contractData, copyText } = useApp();
  const overview = contractData?.overview;
  const referrals = contractData?.directReferralMembers ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="My"
        titleAccent="Referrals"
        subtitle="Direct sponsors and referral counts read from the Core contract."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Direct Referrals" value={String(overview?.directReferralsCount ?? 0)} variant="cyan" />
        <StatCard icon={Network} label="Total Team Members" value={Number(overview?.totalTeamCount ?? 0).toLocaleString()} variant="purple" />
        <StatCard icon={UserCheck} label="Loaded Direct Records" value={String(referrals.length)} variant="cyan" />
        <StatCard icon={Users} label="Direct Income Earned" value={`$${(overview?.directIncome ?? 0).toFixed(2)}`} subValue="USDT" variant="purple" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <SectionCard
          title="Your Referral Link"
          subtitle="New members can register with your wallet as sponsor."
          icon={Link2}
          className="xl:col-span-5"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={user.referralLink || 'Connect and register to get your referral link'}
              className="club-input flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm font-mono-num"
            />
            <button
              type="button"
              disabled={!user.referralLink}
              onClick={() => copyText(user.referralLink, 'Referral link copied!')}
              className="club-btn-copy inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            >
              <Copy className="w-4 h-4" />
              Copy
            </button>
          </div>
          <p className="text-xs text-[#9BB4DC] mt-3">
            The referral address is included as a sponsor parameter. Confirm the sponsor before a new wallet registers.
          </p>
        </SectionCard>

        <SectionCard title="Direct Referrals" icon={Network} className="xl:col-span-7">
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2.5 pr-3">Member</th>
                  <th className="py-2.5 px-3">Registered</th>
                  <th className="py-2.5 px-3">Directs</th>
                  <th className="py-2.5 pl-3 text-right">Team</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
                {referrals.map((member) => (
                  <tr key={member.address}>
                    <td className="py-3 pr-3 text-white font-mono-num">
                      #{member.memberId} · {member.address.slice(0, 6)}...{member.address.slice(-4)}
                    </td>
                    <td className="py-3 px-3 text-[#D6E4FF]">
                      {new Date(member.registrationTime * 1000).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 text-[#D6E4FF]">{member.directReferralsCount}</td>
                    <td className="py-3 pl-3 text-right text-[#D6E4FF]">{member.totalTeamCount}</td>
                  </tr>
                ))}
                {referrals.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#9BB4DC]">
                      No direct referrals found for this wallet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {(overview?.directReferralsCount ?? 0) > referrals.length && (
            <p className="text-xs text-[#9BB4DC] mt-3">
              Showing the first {referrals.length} direct records. The contract stores this list without pagination.
            </p>
          )}
        </SectionCard>
      </div>

      <div className="club-card px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          This contract exposes direct referrals and total team size. Multi-level historical growth charts and member activity require a separate event indexer.
        </span>
      </div>
    </div>
  );
}
