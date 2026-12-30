import { Globe, Users, Trophy, Wallet, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import { useApp } from '../context/AppContext';

export default function GlobalClub() {
  const {
    walletConnected,
    isCorrectNetwork,
    contractData,
    pendingAction,
    enterClub,
    claimPendingClubWithdrawal,
    claimPendingUpgrade,
  } = useApp();
  const overview = contractData?.overview;
  const clubs = contractData?.clubs ?? [];
  const canInteract = walletConnected && isCorrectNetwork && overview?.isRegistered && !pendingAction;

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Global"
        titleAccent="Club"
        subtitle="Live club requirements, positions and pending rewards from the deployed contract."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Globe} label="Club Positions" value={String(clubs.reduce((sum, club) => sum + club.positionCount, 0))} variant="cyan" />
        <StatCard icon={Users} label="Current Club" value={clubs.find((club) => club.clubId === overview?.currentClub)?.name || 'None'} variant="purple" />
        <StatCard icon={Wallet} label="Club Earnings" value={`$${((overview?.globalClubAutoWithdrawIncome ?? 0) + (overview?.globalClub10PercentIncome ?? 0)).toFixed(2)}`} subValue="USDT" variant="cyan" />
        <StatCard icon={Trophy} label="Pending Club Withdrawal" value={`$${(overview?.pendingClubWithdrawal ?? 0).toFixed(2)}`} subValue="USDT" variant="purple" />
      </div>

      {(overview?.pendingClubWithdrawal ?? 0) > 0 && (
        <SectionCard title="Held Auto-Withdrawal" subtitle="This amount is held by the contract until you have at least three direct referrals.">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-mono-num text-white">${overview.pendingClubWithdrawal.toFixed(2)} USDT</p>
            <button
              type="button"
              onClick={claimPendingClubWithdrawal}
              disabled={!canInteract || overview.directReferralsCount < 3}
              className="club-btn-primary px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50"
            >
              Claim held withdrawal
            </button>
          </div>
        </SectionCard>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {clubs.map((club) => {
          const qualified =
            (overview?.directReferralsCount ?? 0) >= club.minDirects &&
            (overview?.totalTeamCount ?? 0) >= club.minTeam;
          const pendingUpgrade = club.pendingUpgrade > 0;
          return (
            <SectionCard
              key={club.clubId}
              title={`${club.clubId}. ${club.name}`}
              subtitle={`Entry $${Number(club.entry).toFixed(2)} USDT · ${club.minDirects} directs · ${club.minTeam} team members required`}
              icon={Globe}
            >
              <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25 p-3">
                  <p className="text-[#9BB4DC]">Your positions</p>
                  <p className="font-bold text-white mt-1">{club.positionCount}</p>
                </div>
                <div className="rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25 p-3">
                  <p className="text-[#9BB4DC]">Completed</p>
                  <p className="font-bold text-white mt-1">{club.completed}</p>
                </div>
                <div className="rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25 p-3">
                  <p className="text-[#9BB4DC]">Earned</p>
                  <p className="font-bold text-white mt-1">${club.earned.toFixed(2)} USDT</p>
                </div>
                <div className="rounded-xl bg-[#041442]/80 border border-[#00A0FF]/25 p-3">
                  <p className="text-[#9BB4DC]">Upgrade reserve</p>
                  <p className="font-bold text-white mt-1">${club.pendingUpgrade.toFixed(2)} USDT</p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3 text-xs">
                <CheckCircle2 className={`w-4 h-4 ${qualified ? 'text-emerald-400' : 'text-amber-400'}`} />
                <span className="text-[#D6E4FF]">
                  {qualified ? 'Meets this club’s entry requirements' : 'Requirements not met yet'}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mt-4">
                {pendingUpgrade && (
                  <button
                    type="button"
                    onClick={() => claimPendingUpgrade(club.clubId)}
                    disabled={!canInteract || !qualified}
                    className="club-btn-primary flex-1 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-50"
                  >
                    Claim held upgrade
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => enterClub(club.clubId)}
                  disabled={!canInteract || !qualified}
                  className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-[#00A0FF]/45 text-[#D6E4FF] disabled:opacity-50"
                >
                  Enter with USDT
                </button>
              </div>
            </SectionCard>
          );
        })}
      </div>
    </div>
  );
}
