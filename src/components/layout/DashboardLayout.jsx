import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/mockData';

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();
  const { toast, dismissToast, chainDataError } = useApp();

  // Always scroll to the top when navigating to a new page
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [location.pathname]);

  const toastStyles =
    toast?.tone === 'warning'
      ? {
          border: 'border-amber-400/75 shadow-[0_10px_32px_rgba(245,158,11,0.35)]',
          iconWrap: 'bg-amber-500/20 border-amber-400/60 text-amber-300',
          bar: 'bg-gradient-to-r from-amber-300 to-amber-500',
          Icon: AlertTriangle,
        }
      : toast?.tone === 'info'
      ? {
          border: 'border-[#00E5FF]/75 shadow-[0_10px_32px_rgba(0,229,255,0.38)]',
          iconWrap: 'bg-[#00D9F5]/20 border-[#00E5FF]/60 text-[#67E8F9]',
          bar: 'bg-gradient-to-r from-[#00E5FF] to-[#3B82F6]',
          Icon: Info,
        }
      : {
          border: 'border-emerald-400/75 shadow-[0_10px_32px_rgba(16,185,129,0.38)]',
          iconWrap: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300',
          bar: 'bg-gradient-to-r from-emerald-300 via-[#00E5FF] to-[#3B82F6]',
          Icon: CheckCircle2,
        };

  return (
    <div className="min-h-screen bg-[#020B2E] text-white relative overflow-x-clip">
      {/* Ambient CLUB36 Glowing Waves Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none select-none z-0 opacity-85"
        aria-hidden="true"
      >
        <img
          src={ASSETS.bgWaves}
          alt=""
          className="w-full h-full object-cover object-right-top"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(2,11,46,0.12) 0%, rgba(2,11,46,0.58) 46%, rgba(2,11,46,0.92) 100%)',
          }}
        />
      </div>

      {/* Fixed Sidebar (collapsible on desktop) + Mobile Drawer */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      {/* Main Content Area */}
      <div
        className={`relative z-10 pt-16 min-h-screen flex flex-col transition-[padding] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[78px]' : 'lg:pl-[248px]'
        }`}
      >
        <Topbar
          onOpenMenu={() => setMobileMenuOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-7 py-5 sm:py-6 max-w-[1600px] w-full mx-auto">
          {chainDataError && (
            <div className="mb-4 rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-100">
              {chainDataError}
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Sleek Top-Right Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 40, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            className={`fixed top-[76px] right-3 left-3 sm:left-auto sm:right-6 z-[90] sm:w-[340px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#072060]/95 via-[#051648]/95 to-[#161556]/95 backdrop-blur-xl border ${toastStyles.border}`}
          >
            <div className="p-3.5 flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${toastStyles.iconWrap}`}
              >
                <toastStyles.Icon className="w-4.5 h-4.5" strokeWidth={2.4} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-xs uppercase tracking-wider text-white/95">
                  {toast.title}
                </p>
                <p className="text-xs sm:text-[13px] text-[#DCE7FF] mt-0.5 leading-snug break-words">
                  {toast.message}
                </p>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg text-[#9BB4DC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Animated progress countdown bar */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3.3, ease: 'linear' }}
              className={`h-1 w-full origin-left ${toastStyles.bar}`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
