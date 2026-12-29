import { NavLink } from 'react-router-dom';
import {
  Home,
  Users,
  UsersRound,
  Coins,
  LayoutGrid,
  Crown,
  Globe,
  RefreshCw,
  ArrowLeftRight,
  Wallet,
  Box,
  Settings,
  Headphones,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { ASSETS } from '../../data/mockData';

export const PRIMARY_NAV = [
  { path: '/', label: 'Dashboard', icon: Home, end: true },
  { path: '/referrals', label: 'My Referrals', icon: Users },
  { path: '/team', label: 'Team', icon: UsersRound },
  { path: '/commissions', label: 'Commissions', icon: Coins },
  { path: '/matrix', label: 'Single Leg Matrix', icon: LayoutGrid },
  { path: '/ranks', label: 'Rank Achiever', icon: Crown },
  { path: '/global-club', label: 'Global Club', icon: Globe },
  { path: '/re-entry', label: 'Re-entry', icon: RefreshCw },
  { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { path: '/wallet', label: 'Wallet', icon: Wallet },
  { path: '/products', label: 'Digital Product', icon: Box },
];

export const SECONDARY_NAV = [
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/support', label: 'Help & Support', icon: Headphones },
];

function SidebarContent({ collapsed = false, onToggleCollapse, onNavigate, onClose }) {
  return (
    <div className="relative flex flex-col h-full club-sidebar-bg overflow-hidden">
      {/* Generated neon sidebar background image */}
      <img
        src={ASSETS.sidebarBg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none z-0 opacity-95"
        referrerPolicy="no-referrer"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(3,14,54,0.42) 0%, rgba(3,13,50,0.62) 50%, rgba(3,14,54,0.18) 82%, rgba(3,14,54,0) 100%)',
        }}
      />

      {/* Top logo area + collapse/close trigger */}
      <div
        className={`relative z-10 flex items-center pt-4 pb-3 shrink-0 ${
          collapsed ? 'justify-center px-2 flex-col gap-3' : 'justify-between px-4'
        }`}
      >
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex items-center justify-center focus:outline-none overflow-hidden"
          aria-label="CLUB36 Home"
        >
          {collapsed ? (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00D9F5] via-[#2563EB] to-[#D51CFF] flex items-center justify-center font-display font-extrabold text-sm text-white shadow-[0_0_16px_rgba(0,217,245,0.45)]">
              36
            </div>
          ) : (
            <img
              src={ASSETS.logo}
              alt="CLUB36"
              className="h-10 w-auto object-contain select-none drop-shadow-[0_0_12px_rgba(0,217,245,0.35)]"
              referrerPolicy="no-referrer"
            />
          )}
        </NavLink>

        {/* Desktop collapse/expand toggle */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.06] border border-[#00A0FF]/35 text-[#DCE7FF] hover:text-white hover:border-[#00D9F5] hover:bg-white/[0.12] transition-colors cursor-pointer shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}

        {/* Mobile close button */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-[#B8C9E8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation */}
      <nav
        className={`relative z-10 flex-1 overflow-y-auto pb-20 space-y-1 ${
          collapsed ? 'px-2' : 'px-3'
        }`}
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center rounded-xl text-[14px] font-medium transition-all whitespace-nowrap ${
                  collapsed
                    ? 'justify-center p-2.5'
                    : 'gap-3 px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'club-nav-active text-white font-semibold'
                    : 'text-[#DCE7FF] hover:text-white hover:bg-white/[0.08]'
                }`
              }
            >
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2.2} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}

        <div className="py-2 px-2">
          <div className="club-glow-divider" />
        </div>

        {SECONDARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center rounded-xl text-[14px] font-medium transition-all whitespace-nowrap ${
                  collapsed
                    ? 'justify-center p-2.5'
                    : 'gap-3 px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'club-nav-active text-white font-semibold'
                    : 'text-[#DCE7FF] hover:text-white hover:bg-white/[0.08]'
                }`
              }
            >
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2.2} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

export default function Sidebar({
  mobileOpen,
  onClose,
  collapsed = false,
  onToggleCollapse,
}) {
  return (
    <>
      {/* Desktop Fixed Sidebar (collapsible) */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[78px]' : 'w-[248px]'
        }`}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#01061E]/75 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative w-[264px] max-w-[82vw] h-full shadow-2xl z-10">
            <SidebarContent onNavigate={onClose} onClose={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}
