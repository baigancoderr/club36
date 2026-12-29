import { useState } from 'react';
import {
  UserCog,
  SlidersHorizontal,
  Shield,
  Wallet,
  Bell,
  AlertTriangle,
  Copy,
  Pencil,
  Globe,
  Palette,
  Lock,
  ShieldCheck,
  Clock,
  Trash2,
  LogOut,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SectionCard from '../components/common/SectionCard';
import Modal from '../components/common/Modal';
import { BnbBadge } from '../components/common/Icons';
import { useApp } from '../context/AppContext';
import { ASSETS, LOGIN_ACTIVITY } from '../data/mockData';

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
        checked
          ? 'bg-gradient-to-r from-[#00D9F5] to-[#087BFF] shadow-[0_0_12px_rgba(0,217,245,0.45)]'
          : 'bg-[#112456] border border-[#00A0FF]/35'
      }`}
    >
      <span
        className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const { user, updateProfile, copyText, showToast, setWalletConnected } = useApp();

  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [language, setLanguage] = useState('English');
  const [themeMode, setThemeMode] = useState('Dark');
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [twoFA, setTwoFA] = useState(true);
  const [network, setNetwork] = useState(user.network);
  const [autoConnect, setAutoConnect] = useState(true);

  const [notifPrefs, setNotifPrefs] = useState({
    transactions: true,
    team: true,
    rank: true,
    commissions: true,
    products: true,
    system: true,
  });

  const [modal, setModal] = useState(null); // 'password' | 'activity' | 'delete'
  const [newPassword, setNewPassword] = useState('');

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile({ username: username.trim() || user.username, email: email.trim() || user.email });
  };

  const togglePref = (key) => {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Sett"
        titleAccent="ings"
        subtitle="Manage your account settings and preferences."
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Card 1: Profile Settings */}
        <SectionCard
          title="Profile Settings"
          subtitle="Update your personal information."
          icon={UserCog}
        >
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="relative shrink-0">
                <div className="w-28 h-28 rounded-full p-[3px] bg-gradient-to-tr from-[#00D9F5] via-[#3B82F6] to-[#D51CFF] shadow-[0_0_24px_rgba(0,217,245,0.4)]">
                  <img
                    src={ASSETS.avatar}
                    alt={username}
                    className="w-full h-full rounded-full object-cover bg-[#061746]"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => showToast('Avatar customization requires upload backend.', 'info')}
                  aria-label="Edit profile avatar"
                  className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-gradient-to-r from-[#00D9F5] to-[#087BFF] text-white flex items-center justify-center shadow-lg border-2 border-[#04113A] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full flex-1 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs font-medium text-[#D6E4FF]">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="club-input sm:col-span-2 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs font-medium text-[#D6E4FF]">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="club-input sm:col-span-2 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                  <label className="text-xs font-medium text-[#D6E4FF]">Wallet Address</label>
                  <div className="sm:col-span-2 relative flex items-center">
                    <input
                      type="text"
                      readOnly
                      value={user.walletShort}
                      className="club-input w-full pl-3 pr-9 py-2 text-sm font-mono-num"
                    />
                    <button
                      type="button"
                      onClick={() => copyText(user.walletFull, 'Wallet address copied!')}
                      className="absolute right-2.5 text-[#B8C9E8] hover:text-[#00D9F5] cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="club-btn-primary w-full py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              Update Profile
            </button>
          </form>
        </SectionCard>

        {/* Card 2: Account Preferences */}
        <SectionCard
          title="Account Preferences"
          subtitle="Customize your experience."
          icon={SlidersHorizontal}
        >
          <div className="divide-y divide-[#00A0FF]/18 flex-1 flex flex-col justify-between text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <span className="flex items-center gap-3 text-white font-medium">
                <Globe className="w-5 h-5 text-[#00D9F5]" />
                Language
              </span>
              <div className="relative w-36 sm:w-44">
                <select
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    showToast(`Language preference set to ${e.target.value}.`, 'info');
                  }}
                  className="appearance-none club-input w-full pl-3 pr-8 py-2 text-xs sm:text-sm cursor-pointer"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Spanish</option>
                  <option>Indonesian</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#B8C9E8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <span className="flex items-center gap-3 text-white font-medium">
                <Palette className="w-5 h-5 text-[#00D9F5]" />
                Theme Mode
              </span>
              <div className="relative w-36 sm:w-44">
                <select
                  value={themeMode}
                  onChange={(e) => {
                    setThemeMode(e.target.value);
                    showToast('CLUB36 dark neon branding stays locked across all pages.', 'info');
                  }}
                  className="appearance-none club-input w-full pl-3 pr-8 py-2 text-xs sm:text-sm cursor-pointer"
                >
                  <option>Dark</option>
                  <option>Midnight Neon</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#B8C9E8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <span className="flex items-center gap-3 text-white font-medium">
                <Bell className="w-5 h-5 text-[#00D9F5]" />
                Notification Settings
              </span>
              <Toggle
                checked={notifEnabled}
                onChange={setNotifEnabled}
                label="Toggle notification settings"
              />
            </div>

            <div className="flex items-center justify-between gap-4 py-3">
              <span className="flex items-center gap-3 text-white font-medium">
                <ShieldCheck className="w-5 h-5 text-[#00D9F5]" />
                Security Alerts
              </span>
              <Toggle
                checked={securityAlerts}
                onChange={setSecurityAlerts}
                label="Toggle security alerts"
              />
            </div>
          </div>
        </SectionCard>

        {/* Card 3: Security Settings */}
        <SectionCard
          title="Security Settings"
          subtitle="Keep your account secure."
          icon={Shield}
        >
          <div className="divide-y divide-[#00A0FF]/18 text-sm">
            <div className="flex items-center justify-between gap-3 py-3.5">
              <span className="flex items-center gap-3 text-white font-medium">
                <Lock className="w-5 h-5 text-[#00D9F5]" />
                Change Password
              </span>
              <button
                type="button"
                onClick={() => setModal('password')}
                className="club-btn-gold-outline px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Update
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 py-3.5">
              <span className="flex items-center gap-3 text-white font-medium">
                <ShieldCheck className="w-5 h-5 text-[#00D9F5]" />
                Two-Factor Authentication (2FA)
              </span>
              <button
                type="button"
                onClick={() => {
                  setTwoFA((prev) => !prev);
                  showToast(
                    twoFA ? '2FA disabled (demo).' : '2FA enabled (demo).',
                    twoFA ? 'warning' : 'success'
                  );
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                  twoFA
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {twoFA ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 py-3.5">
              <span className="flex items-center gap-3 text-white font-medium">
                <Clock className="w-5 h-5 text-[#00D9F5]" />
                Login Activity
              </span>
              <button
                type="button"
                onClick={() => setModal('activity')}
                className="club-btn-gold-outline px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              >
                View Activity
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Card 4: Wallet & Network */}
        <SectionCard
          title="Wallet & Network"
          subtitle="Manage your wallet and network settings."
          icon={Wallet}
        >
          <div className="divide-y divide-[#00A0FF]/18 text-sm">
            <div className="flex items-center justify-between gap-3 py-3.5">
              <span className="flex items-center gap-3 text-white font-medium">
                <Wallet className="w-5 h-5 text-[#00D9F5]" />
                Connected Wallet
              </span>
              <span className="inline-flex items-center gap-2 font-mono-num font-semibold text-white">
                {user.walletShort}
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-3.5">
              <span className="flex items-center gap-3 text-white font-medium">
                <Globe className="w-5 h-5 text-[#00D9F5]" />
                Network
              </span>
              <div className="flex items-center gap-2">
                <BnbBadge size={20} />
                <div className="relative">
                  <select
                    value={network}
                    onChange={(e) => {
                      setNetwork(e.target.value);
                      updateProfile({ network: e.target.value });
                    }}
                    className="appearance-none club-input pl-3 pr-7 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <option value="BEP-20">BEP-20</option>
                    <option value="Polygon">Polygon</option>
                    <option value="ERC-20">ERC-20</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#B8C9E8] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 py-3.5">
              <span className="flex items-center gap-3 text-white font-medium">
                <Shield className="w-5 h-5 text-[#00D9F5]" />
                Auto-Connect Wallet
              </span>
              <Toggle
                checked={autoConnect}
                onChange={setAutoConnect}
                label="Toggle auto-connect wallet"
              />
            </div>
          </div>
        </SectionCard>

        {/* Card 5: Notifications Checklist */}
        <SectionCard
          title="Notifications"
          subtitle="Choose what notifications you want to receive."
          icon={Bell}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
            {[
              { key: 'transactions', label: 'Transaction Updates' },
              { key: 'commissions', label: 'Commission Alerts' },
              { key: 'team', label: 'Team Activity' },
              { key: 'products', label: 'Product Updates' },
              { key: 'rank', label: 'Rank Achievements' },
              { key: 'system', label: 'System Announcements' },
            ].map((item) => {
              const on = notifPrefs[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => togglePref(item.key)}
                  className="flex items-center gap-2.5 text-left text-sm text-white hover:text-[#00D9F5] transition-colors cursor-pointer"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      on ? 'text-emerald-400' : 'text-[#4B6496]'
                    }`}
                  />
                  <span className={on ? 'text-white' : 'text-[#7F98C4]'}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* Card 6: Danger Zone */}
        <SectionCard
          title="Danger Zone"
          subtitle="Irreversible actions. Please be careful."
          icon={AlertTriangle}
          iconClass="text-rose-400"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
            <button
              type="button"
              onClick={() => setModal('delete')}
              className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/50 hover:bg-rose-500/20 text-left transition-colors cursor-pointer"
            >
              <p className="flex items-center gap-2 text-sm font-bold text-rose-400">
                <Trash2 className="w-4 h-4" />
                Delete Account
              </p>
              <p className="text-xs text-[#B8C9E8] mt-1">
                Permanently delete your account and all data.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setWalletConnected(false);
                showToast('Signed out of demo wallet session.', 'info');
              }}
              className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/50 hover:bg-rose-500/20 text-left transition-colors cursor-pointer"
            >
              <p className="flex items-center gap-2 text-sm font-bold text-rose-400">
                <LogOut className="w-4 h-4" />
                Log Out
              </p>
              <p className="text-xs text-[#B8C9E8] mt-1">
                Sign out from your account.
              </p>
            </button>
          </div>
        </SectionCard>
      </div>

      {/* Password Modal */}
      <Modal
        open={modal === 'password'}
        onClose={() => setModal(null)}
        title="Change Password"
        subtitle="Update your CLUB36 dashboard password."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            showToast('Password updated (demo mode).', 'success');
            setNewPassword('');
            setModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-[#D6E4FF] mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="club-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setModal(null)}
              className="flex-1 py-2.5 rounded-xl border border-[#00A0FF]/40 text-[#D6E4FF] text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="club-btn-primary flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
            >
              Save Password
            </button>
          </div>
        </form>
      </Modal>

      {/* Login Activity Modal */}
      <Modal
        open={modal === 'activity'}
        onClose={() => setModal(null)}
        title="Recent Login Activity"
        subtitle="Active devices and sign-in locations."
      >
        <div className="space-y-2.5">
          {LOGIN_ACTIVITY.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-[#04113A] border border-[#00A0FF]/30 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-semibold text-white">{log.device}</p>
                <p className="text-[#9BB4DC] mt-0.5">
                  {log.location} · <span className="font-mono-num">{log.ip}</span>
                </p>
              </div>
              <span className="text-[#00D9F5] font-semibold whitespace-nowrap">{log.time}</span>
            </div>
          ))}
        </div>
      </Modal>

      {/* Delete Account Modal */}
      <Modal
        open={modal === 'delete'}
        onClose={() => setModal(null)}
        title="Delete Account?"
        subtitle="This action is disabled in the interactive demo."
      >
        <p className="text-sm text-[#D6E4FF] mb-4">
          Permanent account deletion requires backend confirmation and smart contract verification.
        </p>
        <button
          type="button"
          onClick={() => setModal(null)}
          className="club-btn-primary w-full py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
        >
          Keep My Account
        </button>
      </Modal>
    </div>
  );
}
