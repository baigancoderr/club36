import { useState } from 'react';
import { Users, UserCheck, Network, List, GitBranch, Info } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import { useApp } from '../context/AppContext';

export default function Team() {
  const { contractData } = useApp();
  const [viewMode, setViewMode] = useState('list');
  const overview = contractData?.overview;
  const members = contractData?.directReferralMembers ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="My"
        titleAccent="Team"
        subtitle="On-chain team counts and direct branch summaries."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Team Members" value={Number(overview?.totalTeamCount ?? 0).toLocaleString()} variant="cyan" />
        <StatCard icon={UserCheck} label="Direct Team" value={String(overview?.directReferralsCount ?? 0)} variant="purple" />
        <StatCard icon={Network} label="Current Rank" value={`Rank ${overview?.rank ?? 0}`} variant="cyan" />
        <StatCard icon={Users} label="Loaded Direct Branches" value={String(members.length)} variant="purple" />
      </div>

      <SectionCard
        title="Direct Team Members"
        icon={Network}
        action={
          <div className="inline-flex items-center gap-1">
            <button type="button" onClick={() => setViewMode('tree')} className={`p-2 rounded-lg ${viewMode === 'tree' ? 'bg-[#087BFF]/40 text-white' : 'text-[#B8C9E8]'}`} aria-label="Tree view">
              <GitBranch className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-[#087BFF]/40 text-white' : 'text-[#B8C9E8]'}`} aria-label="List view">
              <List className="w-4 h-4" />
            </button>
          </div>
        }
      >
        {viewMode === 'tree' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {members.map((member) => (
              <div key={member.address} className="rounded-xl bg-[#041442]/80 border border-[#00A0FF]/30 p-3">
                <p className="text-sm font-semibold text-white">Member #{member.memberId}</p>
                <p className="font-mono-num text-xs text-[#9BB4DC] mt-1">{member.address.slice(0, 8)}...{member.address.slice(-6)}</p>
                <p className="text-xs text-[#D6E4FF] mt-2">Team: {member.totalTeamCount} · Directs: {member.directReferralsCount}</p>
              </div>
            ))}
            {members.length === 0 && <p className="text-sm text-[#9BB4DC]">No direct members found.</p>}
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2.5 pr-3">Member</th>
                  <th className="py-2.5 px-3">Join date</th>
                  <th className="py-2.5 px-3">Directs</th>
                  <th className="py-2.5 pl-3 text-right">Team</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
                {members.map((member) => (
                  <tr key={member.address}>
                    <td className="py-3 pr-3 font-mono-num text-white">#{member.memberId} · {member.address.slice(0, 6)}...{member.address.slice(-4)}</td>
                    <td className="py-3 px-3 text-[#D6E4FF]">{new Date(member.registrationTime * 1000).toLocaleDateString()}</td>
                    <td className="py-3 px-3 text-[#D6E4FF]">{member.directReferralsCount}</td>
                    <td className="py-3 pl-3 text-right text-[#D6E4FF]">{member.totalTeamCount}</td>
                  </tr>
                ))}
                {members.length === 0 && (
                  <tr><td colSpan={4} className="py-8 text-center text-[#9BB4DC]">No direct members found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <div className="club-card px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          The contracts provide team totals and direct branch counts. Geographic distribution, active-member labels and unlimited tree browsing are not contract data.
        </span>
      </div>
    </div>
  );
}
