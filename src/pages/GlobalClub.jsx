import {
  Users,
  Globe,
  Trophy,
  TrendingUp,
  Target,
  CheckCircle2,
  RefreshCw,
  Diamond,
  Star,
  Rocket,
  Handshake,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import ProgressRing from '../components/common/ProgressRing';
import { CountryFlag } from '../components/common/Icons';
import {
  GLOBAL_REGIONS,
  TOP_COUNTRIES,
  ASSETS,
} from '../data/mockData';

export default function GlobalClub() {
  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Global"
        titleAccent="Club"
        subtitle="Be a part of our growing global community."
      />

      {/* Row 1: 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Members"
          value="248,752"
          trend="+15.7%"
          variant="cyan"
        />
        <StatCard
          imgSrc={ASSETS.globe}
          imgAlt="Countries"
          label="Countries"
          value="120+"
          trend="+2.3%"
          variant="purple"
        />
        <StatCard
          imgSrc={ASSETS.trophy}
          imgAlt="Top Country"
          label="Top Country"
          value={
            <span className="inline-flex items-center gap-2">
              <CountryFlag code="IN" />
              <span>India</span>
            </span>
          }
          variant="cyan"
        />
        <StatCard
          icon={TrendingUp}
          label="Global Growth"
          value="+18.9%"
          variant="purple"
        />
      </div>

      {/* Row 2: Global Club Network Map + Global Club Progress */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Global Club Network"
          icon={Globe}
          className="xl:col-span-8 relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row items-center gap-5 my-auto">
            <div className="relative flex-1 w-full rounded-xl overflow-hidden border border-[#00A0FF]/30 bg-[#030F36]">
              <img
                src={ASSETS.worldMap}
                alt="CLUB36 Global Network Map"
                className="w-full h-56 sm:h-64 object-cover"
                referrerPolicy="no-referrer"
              />
              {/* Center glowing CLUB36 emblem overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-20 h-20 rounded-full bg-[#04113A]/90 border-2 border-[#00D9F5] shadow-[0_0_32px_rgba(0,217,245,0.7),0_0_52px_rgba(213,28,255,0.45)] flex items-center justify-center p-2.5">
                  <img
                    src={ASSETS.logo}
                    alt="CLUB36"
                    className="w-full h-auto object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>

            <div className="w-full md:w-44 space-y-2.5 shrink-0">
              {GLOBAL_REGIONS.map((reg) => (
                <div key={reg.name} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 text-[#D6E4FF]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: reg.color }}
                    />
                    <span className="truncate">{reg.name}</span>
                  </span>
                  <span className="font-semibold text-white tabular-nums">{reg.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Global Club Progress"
          icon={Target}
          className="xl:col-span-4"
        >
          <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-5 my-auto">
            <div className="shrink-0">
              <ProgressRing
                percentage={78}
                size={142}
                strokeWidth={13}
                id="globalRingGrad"
              />
            </div>
            <div className="w-full space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#041442]/80 border border-emerald-400/30">
                <span className="flex items-center gap-2 text-white font-semibold truncate">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  100K Members
                </span>
                <span className="text-emerald-400 font-semibold whitespace-nowrap">Achieved</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#041442]/80 border border-emerald-400/30">
                <span className="flex items-center gap-2 text-white font-semibold truncate">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  150 Countries
                </span>
                <span className="text-emerald-400 font-semibold whitespace-nowrap">Achieved</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#041442]/80 border border-[#00D9F5]/35">
                <span className="flex items-center gap-2 text-white font-semibold truncate">
                  <RefreshCw className="w-4 h-4 text-[#00D9F5] shrink-0" />
                  Expansion
                </span>
                <span className="text-[#00E5FF] font-semibold whitespace-nowrap">In Progress</span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#00A0FF]/18">
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-[#B8C9E8]">Global Milestone Completion</span>
              <span className="font-bold text-[#00E5FF] tabular-nums">78%</span>
            </div>
            <div className="h-2.5 club-progress-track">
              <div className="h-full club-progress-fill" style={{ width: '78%' }} />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Row 3: Top Countries + Global Club Benefits + Our Global Presence */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Top Countries"
          icon={Trophy}
          iconClass="text-amber-400"
          className="xl:col-span-4"
          action={
            <Link
              to="/team"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5] hover:underline"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="space-y-3 my-auto">
            {TOP_COUNTRIES.map((c) => (
              <div key={c.code} className="flex items-center gap-3 text-xs">
                <span className="w-5 h-5 rounded-full bg-[#061A52] border border-[#00A0FF]/40 text-[#B8C9E8] font-bold flex items-center justify-center shrink-0">
                  {c.pos}
                </span>
                <CountryFlag code={c.code} />
                <span className="w-20 font-medium text-white truncate">{c.name}</span>
                <div className="flex-1 h-2 club-progress-track">
                  <div
                    className="h-full bg-gradient-to-r from-[#00D9F5] to-[#087BFF] rounded-full"
                    style={{ width: `${Math.min(100, c.pct * 2.1)}%` }}
                  />
                </div>
                <span className="w-10 text-right font-semibold text-white tabular-nums">
                  {c.pct}%
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Global Club Benefits"
          icon={Diamond}
          className="xl:col-span-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
            {[
              { icon: Globe, title: 'Worldwide Community', desc: 'Join a global network', color: 'text-[#00D9F5]' },
              { icon: Star, title: 'Exclusive Events', desc: 'Be part of special events', color: 'text-amber-400' },
              { icon: Rocket, title: 'Greater Rewards', desc: 'Earn more globally', color: 'text-[#38BDF8]' },
              { icon: Handshake, title: 'Global Support', desc: 'Get help anywhere', color: 'text-[#00F0FF]' },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="p-4 rounded-xl bg-[#041442]/85 border border-[#00A0FF]/35 flex flex-col items-center text-center hover:border-[#00D9F5]/70 transition-colors"
                >
                  <Icon className={`w-6 h-6 ${b.color} mb-2`} />
                  <p className="font-display font-semibold text-sm text-white">{b.title}</p>
                  <p className="text-xs text-[#9BB4DC] mt-0.5">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Our Global Presence"
          icon={MapPin}
          className="md:col-span-2 xl:col-span-3"
        >
          <div className="flex items-center justify-center flex-1">
            <img
              src={ASSETS.globe}
              alt="CLUB36 Holographic Global Presence Globe"
              className="w-44 h-44 object-contain rounded-xl club-blend-image"
              referrerPolicy="no-referrer"
            />
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
