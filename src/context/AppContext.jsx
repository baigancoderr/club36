import { createContext, useContext, useState, useCallback } from 'react';
import {
  INITIAL_USER,
  INITIAL_NOTIFICATIONS,
  INITIAL_REENTRY_HISTORY,
  INITIAL_TRANSACTIONS,
  INITIAL_WALLET_ACTIVITY,
  INITIAL_PURCHASES,
  INITIAL_TICKETS,
} from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(INITIAL_USER);
  const [walletConnected, setWalletConnected] = useState(true);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [walletActivity, setWalletActivity] = useState(INITIAL_WALLET_ACTIVITY);
  const [reentryHistory, setReentryHistory] = useState(INITIAL_REENTRY_HISTORY);
  const [reentryCount, setReentryCount] = useState(1);
  const [purchases, setPurchases] = useState(INITIAL_PURCHASES);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'success', title) => {
    const id = Date.now();
    const resolvedTitle =
      title ||
      (tone === 'warning'
        ? 'Attention'
        : tone === 'info'
        ? 'Notice'
        : 'Success');
    setToast({ id, message, tone, title: resolvedTitle });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const copyText = useCallback(
    async (text, label = 'Copied to clipboard') => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Fallback silently for restricted iframe contexts
      }
      showToast(label, 'success');
    },
    [showToast]
  );

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read', 'info');
  }, [showToast]);

  const recordTransaction = useCallback(
    ({ type, amount, positive, walletLabel, walletType }) => {
      const now = 'Dec 01, 2025 • Just now';
      const randomHash =
        '0x' +
        Math.random().toString(16).slice(2, 6) +
        '...' +
        Math.random().toString(16).slice(2, 6);

      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          date: now,
          type,
          amount: Number(amount),
          positive,
          status: 'Completed',
          hash: randomHash,
        },
        ...prev,
      ]);

      if (walletLabel) {
        setWalletActivity((prev) => [
          {
            id: `wa-${Date.now()}`,
            type: walletType || (positive ? 'deposit' : 'withdraw'),
            label: walletLabel,
            date: now,
            status: 'Completed',
          },
          ...prev,
        ]);
      }

      setUser((prev) => ({
        ...prev,
        walletBalance: Math.max(
          0,
          Number((prev.walletBalance + (positive ? Number(amount) : -Number(amount))).toFixed(2))
        ),
      }));
    },
    []
  );

  const executeReentry = useCallback(
    (paymentMethod) => {
      if (reentryCount >= 3) {
        showToast('Maximum 3 re-entry cycles reached for this period.', 'warning');
        return false;
      }
      const randomHash =
        '0x' + Math.random().toString(16).slice(2, 6) + '...' + Math.random().toString(16).slice(2, 6);
      setReentryCount((c) => c + 1);
      setReentryHistory((prev) => [
        {
          id: `re-${Date.now()}`,
          date: 'Dec 01, 2025 • Just now',
          amount: '$25.00',
          status: 'Completed',
          hash: randomHash,
        },
        ...prev,
      ]);
      recordTransaction({
        type: 'Re-entry',
        amount: 25,
        positive: false,
        walletLabel: `Re-entry fee via ${paymentMethod}`,
        walletType: 'withdraw',
      });
      showToast('Demo re-entry cycle recorded successfully.', 'success');
      return true;
    },
    [reentryCount, recordTransaction, showToast]
  );

  const purchaseProduct = useCallback(
    (product) => {
      if (user.walletBalance < product.price) {
        showToast('Insufficient demo USDT balance. Deposit USDT in Wallet first.', 'warning');
        return false;
      }
      const randomHash =
        '0x' + Math.random().toString(16).slice(2, 6) + '...' + Math.random().toString(16).slice(2, 6);
      setPurchases((prev) => [
        {
          id: `p-${Date.now()}`,
          date: 'Dec 01, 2025 • Just now',
          product: product.name,
          amount: `$${product.price.toFixed(2)}`,
          status: 'Completed',
          hash: randomHash,
        },
        ...prev,
      ]);
      recordTransaction({
        type: 'Other',
        amount: product.price,
        positive: false,
        walletLabel: `Purchased ${product.name}`,
        walletType: 'withdraw',
      });
      showToast(`${product.name} added to Purchase History (demo).`, 'success');
      return true;
    },
    [user.walletBalance, recordTransaction, showToast]
  );

  const createTicket = useCallback(
    (subject, category) => {
      const id = `TKT-${2054 + tickets.length}`;
      setTickets((prev) => [
        {
          id,
          subject,
          category,
          date: 'Dec 01, 2025',
          status: 'Open',
        },
        ...prev,
      ]);
      showToast(`Support ticket ${id} submitted.`, 'success');
    },
    [tickets.length, showToast]
  );

  const updateProfile = useCallback(
    (updates) => {
      setUser((prev) => ({ ...prev, ...updates }));
      showToast('Profile settings updated.', 'success');
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        walletConnected,
        setWalletConnected,
        notifications,
        markAllRead,
        transactions,
        walletActivity,
        recordTransaction,
        reentryHistory,
        reentryCount,
        executeReentry,
        purchases,
        purchaseProduct,
        tickets,
        createTicket,
        updateProfile,
        copyText,
        showToast,
        dismissToast,
        toast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
