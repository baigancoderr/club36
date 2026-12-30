import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Home,
  Search,
  Bell,
  Wallet,
  ChevronDown,
  Copy,
  Settings,
  LogOut,
  CheckCheck,
  ExternalLink,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/mockData';
import { PRIMARY_NAV, SECONDARY_NAV } from './Sidebar';

const ALL_PAGES = [...PRIMARY_NAV, ...SECONDARY_NAV];

const ROUTE_LABELS = {
  '/': 'Overview',
  '/referrals': 'My Referrals',
  '/team': 'Team',
  '/commissions': 'Commissions',
  '/matrix': 'Single Leg Matrix',
  '/ranks': 'Rank Achiever',
  '/global-club': 'Global Club',
  '/re-entry': 'Re-entry',
  '/transactions': 'Transactions',
  '/wallet': 'Wallet',
  '/products': 'Digital Product',
  '/settings': 'Settings',
  '/support': 'Help & Support',
};

export default function Topbar({ onOpenMenu, sidebarCollapsed = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    walletConnected,
    walletName,
    isCorrectNetwork,
    chainDataLoading,
    connectWallet,
    disconnectWallet,
    switchToBscTestnet,
    contractData,
    notifications,
    markAllRead,
    copyText,
  } = useApp();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activePanel, setActivePanel] = useState(null); // 'notif' | 'wallet' | null
  const [anchorPos, setAnchorPos] = useState({ top: 72, right: 16, isMobile: false });

  const searchRef = useRef(null);
  const notifBtnRef = useRef(null);
  const walletBtnRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const currentLabel = ROUTE_LABELS[location.pathname] || 'Overview';

  const searchMatches = query.trim()
    ? ALL_PAGES.filter((p) => p.label.toLowerCase().includes(query.trim().toLowerCase()))
    : [];

  const computePos = useCallback((panelName) => {
    const isMobile = window.innerWidth < 640;
    if (isMobile) {
      setAnchorPos({ top: 72, right: 12, isMobile: true });
      return;
    }
    const btn = panelName === 'notif' ? notifBtnRef.current : walletBtnRef.current;
    if (!btn) {
      setAnchorPos({ top: 72, right: 24, isMobile: false });
      return;
    }
    const rect = btn.getBoundingClientRect();
    const rightOffset = Math.max(12, Math.round(window.innerWidth - rect.right));
    setAnchorPos({
      top: Math.round(rect.bottom + 10),
      right: rightOffset,
      isMobile: false,
    });
  }, []);

  const togglePanel = (panelName) => {
    setActivePanel((prev) => {
      if (prev === panelName) return null;
      computePos(panelName);
      return panelName;
    });
  };

  useEffect(() => {
    setActivePanel(null);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!activePanel) return;
    const onResize = () => computePos(activePanel);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activePanel, computePos]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setActivePanel(null);
        setSearchOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSearchSelect = (path) => {
    setQuery('');
    setSearchOpen(false);
    navigate(path);
  };

  const closePanels = () => setActivePanel(null);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-30 h-16 px-3 sm:px-6 lg:px-7 flex items-center justify-between gap-2 sm:gap-5 transition-[left] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:left-[78px]' : 'lg:left-[248px]'
        }`}
      >
        {/* Background layer isolated from foreground interactive controls */}
        <div
          aria-hidden="true"
          className="absolute inset-0 club-topbar-bg pointer-events-none"
        />

        {/* Left: Hamburger + Breadcrumb */}
        <div className="relative z-10 flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg text-[#DCE7FF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav className="flex items-center gap-2 text-sm min-w-0">
            <Link
              to="/"
              className="text-white hover:text-[#00D9F5] transition-colors shrink-0"
              aria-label="Dashboard Home"
            >
              <Home className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="hidden sm:inline text-[#D6E4FF] hover:text-white transition-colors whitespace-nowrap"
            >
              Dashboard
            </Link>
            <span className="hidden sm:inline text-[#7D9AC8]">/</span>
            <span className="text-[#00E5FF] font-semibold truncate max-w-[125px] sm:max-w-none">
              {currentLabel}
            </span>
          </nav>
        </div>

        {/* Center: Global Search (md+) */}
        <div ref={searchRef} className="relative z-10 hidden md:block flex-1 max-w-md mx-2">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-[#B8C9E8] pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search anything..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#06184B]/85 border border-[#00A0FF]/45 text-sm text-white placeholder-[#9CB4DE] focus:outline-none focus:border-[#00E5FF] focus:shadow-[0_0_16px_rgba(0,217,245,0.3)] transition-all"
            />
          </div>
          {searchOpen && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 z-50">
              <div className="club-card p-2 max-h-72 overflow-y-auto shadow-2xl">
                {searchMatches.length > 0 ? (
                  searchMatches.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => handleSearchSelect(item.path)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#DCE7FF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-[#00D9F5]" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })
                ) : (
                  <p className="px-3 py-2 text-xs text-[#9BB4DC]">No matching page found.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Notifications, Wallet, Avatar */}
        <div className="relative z-10 flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            ref={notifBtnRef}
            type="button"
            onClick={() => togglePanel('notif')}
            aria-label="Notifications"
            className={`relative p-2 rounded-full text-white transition-colors cursor-pointer ${
              activePanel === 'notif' ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center shadow-[0_0_10px_rgba(244,63,94,0.75)]">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            ref={walletBtnRef}
            type="button"
            onClick={() => togglePanel('wallet')}
            className={`flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#061A52]/90 border text-xs sm:text-[13px] font-semibold text-white transition-all cursor-pointer whitespace-nowrap ${
              activePanel === 'wallet'
                ? 'border-[#00E5FF] shadow-[0_0_14px_rgba(0,229,255,0.4)]'
                : 'border-[#00A0FF]/50 hover:border-[#00E5FF]'
            }`}
          >
            <Wallet className="w-4 h-4 text-[#00E5FF] shrink-0" />
            <span className="font-mono-num hidden sm:inline">
              {walletConnected ? user.walletShort : 'Connect'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#B8C9E8] shrink-0" />
          </button>

          <Link
            to="/settings"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#00E5FF] via-[#3B82F6] to-[#D51CFF] shrink-0 block hover:scale-105 transition-transform"
            title={`${user.username} — Settings`}
          >
            <img
              src={ASSETS.avatar}
              alt={user.username}
              className="w-full h-full rounded-full object-cover bg-[#061746]"
              referrerPolicy="no-referrer"
            />
          </Link>
        </div>
      </header>

      {/* Portal Dropdowns: anchored right beneath clicked icon on >=sm, centered full-width below <sm */}
      {activePanel &&
        createPortal(
          <div className="fixed inset-0 z-[70]" onClick={closePanels}>
            <div className="fixed inset-0 bg-[#01061E]/55 sm:bg-transparent backdrop-blur-[2px] sm:backdrop-blur-none" />

            <div
              onClick={(e) => e.stopPropagation()}
              style={
                anchorPos.isMobile
                  ? { top: anchorPos.top, left: 12, right: 12 }
                  : {
                      top: anchorPos.top,
                      right: anchorPos.right,
                      width: activePanel === 'notif' ? 360 : 288,
                    }
              }
              className="fixed max-h-[calc(100vh-88px)] overflow-y-auto"
            >
              {activePanel === 'notif' ? (
                <div className="club-card p-4 shadow-[0_20px_54px_rgba(0,0,0,0.82)] w-full">
                  <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-[#00A0FF]/30">
                    <span className="font-display font-bold text-sm text-white">
                      Notifications ({unreadCount} unread)
                    </span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#00E5FF] hover:underline cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={closePanels}
                        aria-label="Close notifications"
                        className="p-1 rounded-lg text-[#B8C9E8] hover:text-white hover:bg-white/10 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 rounded-xl border ${
                          n.unread
                            ? 'bg-[#087BFF]/20 border-[#00D9F5]/45'
                            : 'bg-white/[0.04] border-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-white leading-snug">{n.title}</p>
                          <span className="text-[10px] text-[#9BB4DC] whitespace-nowrap shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-xs text-[#C8D8F5] mt-1 leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="club-card-purple p-4 shadow-[0_20px_54px_rgba(0,0,0,0.82)] w-full">
                  <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-white/15">
                    <div className="min-w-0">
                      <p className="text-[11px] text-[#B8C9E8]">
                        {walletConnected
                          ? `Connected Wallet (${walletName ? `${walletName} · ` : ''}${user.network})`
                          : 'Wallet not connected'}
                      </p>
                      <p className="font-mono-num text-sm font-semibold text-white mt-0.5 break-all">
                        {walletConnected ? user.walletShort : 'Disconnected'}
                      </p>
                      <p className="text-xs text-[#00E5FF] font-semibold mt-1 tabular-nums">
                        Wallet USDT: {contractData?.walletUsdtBalance.toFixed(2) ?? '0.00'}
                      </p>
                      <p className="text-xs text-[#B8C9E8] font-semibold mt-1 tabular-nums">
                        Claimable: {contractData?.overview.totalAvailableToWithdraw.toFixed(2) ?? '0.00'} USDT
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closePanels}
                      aria-label="Close wallet menu"
                      className="p-1 rounded-lg text-[#B8C9E8] hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {walletConnected && (
                      <button
                        type="button"
                        onClick={() => {
                          connectWallet();
                          closePanels();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#E2EEFF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Wallet className="w-4 h-4 text-[#00D9F5]" />
                        Change Wallet
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        copyText(user.walletFull, 'Wallet address copied');
                        closePanels();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#E2EEFF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Copy className="w-4 h-4 text-[#00D9F5]" />
                      Copy Wallet Address
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closePanels();
                        navigate('/wallet');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#E2EEFF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4 text-[#00D9F5]" />
                      Open Wallet
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closePanels();
                        navigate('/settings');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#E2EEFF] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-[#E879F9]" />
                      Wallet Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!walletConnected) connectWallet();
                        else if (!isCorrectNetwork) switchToBscTestnet();
                        else disconnectWallet();
                        closePanels();
                      }}
                      disabled={chainDataLoading}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-rose-300 hover:text-rose-200 hover:bg-rose-500/15 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <LogOut className="w-4 h-4" />
                      {!walletConnected
                        ? 'Connect Wallet'
                        : isCorrectNetwork
                        ? 'Disconnect Wallet'
                        : 'Switch to BSC Testnet'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
