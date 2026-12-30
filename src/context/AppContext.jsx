import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { Contract, Interface, parseUnits } from 'ethers';
import {
  INITIAL_USER,
  INITIAL_NOTIFICATIONS,
  INITIAL_PURCHASES,
  INITIAL_TICKETS,
} from '../data/mockData';
import {
  BSC_TESTNET_CHAIN_ID,
  CORE_ABI,
  CLUB_ABI,
  DASHBOARD_ABI,
  CONTRACT_ADDRESSES,
  ERC20_ABI,
  getContractInstances,
  getErrorMessage,
  createProvider,
  formatUsdt,
} from '../lib/club36';
import WalletPicker from '../components/common/WalletPicker';

const AppContext = createContext(null);
const MAX_SAVED_TRANSACTIONS = 50;

function getTransactionHistoryKey(address) {
  return `club36:transactions:${BSC_TESTNET_CHAIN_ID}:${address.toLowerCase()}`;
}

function readTransactionHistory(address) {
  if (!address) return [];
  const saved = window.localStorage.getItem(getTransactionHistoryKey(address));
  if (!saved) return [];
  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed)) throw new Error('Saved transaction history has an invalid format.');
  return parsed
    .filter(
      (transaction) =>
        transaction && typeof transaction.hash === 'string' && /^0x[a-fA-F0-9]{64}$/.test(transaction.hash)
    )
    .slice(0, MAX_SAVED_TRANSACTIONS);
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(INITIAL_USER);
  const [provider, setProvider] = useState(null);
  const [injectedProvider, setInjectedProvider] = useState(null);
  const [walletName, setWalletName] = useState('');
  const [availableWallets, setAvailableWallets] = useState([]);
  const [walletDiscoveryComplete, setWalletDiscoveryComplete] = useState(false);
  const [walletPickerOpen, setWalletPickerOpen] = useState(false);
  const restoreAttempted = useRef(false);
  const historyAddress = useRef('');
  const refreshRequestId = useRef(0);
  const loadedDataAddress = useRef('');
  const [account, setAccount] = useState('');
  const [chainId, setChainId] = useState(null);
  const [contractData, setContractData] = useState(null);
  const [chainDataLoading, setChainDataLoading] = useState(false);
  const [chainDataError, setChainDataError] = useState('');
  const [pendingAction, setPendingAction] = useState('');
  const [transactionLookupLoading, setTransactionLookupLoading] = useState(false);
  const [recentOnchainTransactions, setRecentOnchainTransactions] = useState([]);
  const walletConnected = Boolean(account);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [reentryHistory, setReentryHistory] = useState([]);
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

  const restoreTransactionHistory = useCallback((address) => {
    historyAddress.current = address || '';
    try {
      setRecentOnchainTransactions(readTransactionHistory(address));
    } catch (error) {
      setRecentOnchainTransactions([]);
      showToast(
        `Could not restore saved transaction details: ${getErrorMessage(error)}`,
        'warning',
        'Transaction history unavailable'
      );
    }
  }, [showToast]);

  const saveConfirmedTransaction = useCallback(
    (transaction, receipt, label, networkId, date = new Date().toLocaleString()) => {
      const transactionAddress = transaction.from;
      const confirmedTransaction = {
        id: receipt.hash,
        label,
        hash: receipt.hash,
        date,
        status: 'Confirmed',
        chainId: Number(networkId),
        from: transactionAddress,
        to: transaction.to || '',
        value: transaction.value?.toString() || '0',
        nonce: transaction.nonce,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed?.toString() || '0',
        effectiveGasPrice:
          receipt.gasPrice?.toString() || transaction.gasPrice?.toString() || '',
        functionSelector: transaction.data?.slice(0, 10) || '',
      };
      let savedHistory = [];
      try {
        savedHistory = readTransactionHistory(transactionAddress);
      } catch (error) {
        setChainDataError(
          `Could not read previous browser transaction history: ${getErrorMessage(error)}`
        );
        showToast(
          'This confirmed transaction will be shown, but earlier saved history could not be read.',
          'warning',
          'Transaction history issue'
        );
      }
      const updatedHistory = [
        confirmedTransaction,
        ...savedHistory.filter((item) => item.hash !== receipt.hash),
      ].slice(0, MAX_SAVED_TRANSACTIONS);
      try {
        window.localStorage.setItem(
          getTransactionHistoryKey(transactionAddress),
          JSON.stringify(updatedHistory)
        );
      } catch (error) {
        const message = `Transaction confirmed, but browser history could not be saved: ${getErrorMessage(error)}`;
        setChainDataError(message);
        showToast(message, 'warning', 'History not saved');
      }
      if (historyAddress.current.toLowerCase() === transactionAddress.toLowerCase()) {
        setRecentOnchainTransactions(updatedHistory);
      }
    },
    [showToast]
  );

  const clearWallet = useCallback(() => {
    refreshRequestId.current += 1;
    loadedDataAddress.current = '';
    historyAddress.current = '';
    setProvider(null);
    setInjectedProvider(null);
    setWalletName('');
    setAccount('');
    setChainId(null);
    setContractData(null);
    setChainDataLoading(false);
    setChainDataError('');
    setUser(INITIAL_USER);
    setRecentOnchainTransactions([]);
    setReentryHistory([]);
  }, []);

  const refreshContractData = useCallback(async (walletAddress, walletProvider) => {
    if (!walletAddress || !walletProvider) return;

    const requestId = ++refreshRequestId.current;
    const accountChanged =
      loadedDataAddress.current &&
      loadedDataAddress.current.toLowerCase() !== walletAddress.toLowerCase();
    if (accountChanged) {
      setContractData(null);
      setReentryHistory([]);
      setUser(INITIAL_USER);
    }
    setChainDataLoading(true);
    setChainDataError('');
    try {
      const network = await walletProvider.getNetwork();
      if (requestId !== refreshRequestId.current) return;
      setChainId(network.chainId);
      if (network.chainId !== BSC_TESTNET_CHAIN_ID) {
        setContractData(null);
        loadedDataAddress.current = '';
        setChainDataError('Switch your wallet to BNB Smart Chain Testnet to read CLUB36 data.');
        return;
      }

      const { core, club, dashboard } = getContractInstances(walletProvider);
      const blockTag = await walletProvider.getBlockNumber();
      const overview = await dashboard.getUserOverview(walletAddress, { blockTag });
      const [
        tokenAddress,
        rootAddress,
        directReferrals,
        positionIds,
        clubData,
        totalMembers,
        platformTotals,
        reentryRecords,
        nativeBalance,
        clubSummary,
        singleLeg,
      ] = await Promise.all([
        core.usdt({ blockTag }),
        core.rootAccount({ blockTag }),
        core.getDirectReferrals(walletAddress, { blockTag }),
        core.getMemberPositions(walletAddress, { blockTag }),
        Promise.all(
          Array.from({ length: 8 }, async (_, index) => {
            const clubId = index + 1;
            const config = await club.getClubConfig(clubId, { blockTag });
            return {
              clubId,
              name: config.name,
              entry: formatUsdt(config.entry),
              minDirects: Number(config.minDirects),
              minTeam: Number(config.minTeam),
            };
          })
        ),
        core.totalMembers({ blockTag }),
        dashboard.getGlobalPlatformTotals({ blockTag }),
        club.getMemberReentryHistory(walletAddress, { blockTag }),
        walletProvider.getBalance(walletAddress, blockTag),
        dashboard.getMemberClubSummary(walletAddress, { blockTag }),
        overview.isRegistered
          ? dashboard.get20LevelSingleLeg(walletAddress, { blockTag })
          : Promise.resolve(null),
      ]);
      const token = new Contract(tokenAddress, ERC20_ABI, walletProvider);
      const [tokenDecimals, walletTokenBalance] = await Promise.all([
        token.decimals({ blockTag }),
        token.balanceOf(walletAddress, { blockTag }),
      ]);
      if (Number(tokenDecimals) !== 18) {
        throw new Error(`Unexpected USDT decimals: expected 18, received ${tokenDecimals}.`);
      }

      const data = {
        address: walletAddress,
        tokenAddress,
        rootAddress,
        totalMembers: Number(totalMembers),
        readBlockNumber: blockTag,
        platformTotals: {
          globalClubPool: Number(formatUsdt(platformTotals.globalClubPool)),
          poolReserve: Number(formatUsdt(platformTotals.poolReserve)),
          totalClaimableBalances: Number(formatUsdt(platformTotals.totalClaimableBalances)),
          club1AutoEntryCursor: Number(platformTotals.club1AutoEntryCursor),
        },
        walletUsdtBalance: Number(formatUsdt(walletTokenBalance)),
        walletNativeBalance: Number(formatUsdt(nativeBalance)),
        directReferrals: Array.from(directReferrals),
        directReferralMembers: await Promise.all(
          Array.from(directReferrals).slice(0, 20).map(async (address) => {
            const member = await core.getMember(address, { blockTag });
            return {
              address,
              memberId: Number(member.memberId),
              registrationTime: Number(member.registrationTime),
              directReferralsCount: Number(member.directReferralsCount),
              totalTeamCount: Number(member.totalTeamCount),
              rank: Number(member.rank),
            };
          })
        ),
        positionIds: Array.from(positionIds, Number),
        singleLeg: {
          uplines: Array.from(singleLeg?.uplines ?? []),
          uplineDirects: Array.from(singleLeg?.uplineDirects ?? [], Number),
          uplineEligible: Array.from(singleLeg?.uplineEligible ?? []),
          downlines: Array.from(singleLeg?.downlines ?? []),
          downlineDirects: Array.from(singleLeg?.downlineDirects ?? [], Number),
          downlineEligible: Array.from(singleLeg?.downlineEligible ?? []),
        },
        clubs: clubData.map((club, index) => ({
          ...club,
          positionCount: Number(clubSummary[0][index]),
          completed: Number(clubSummary[1][index]),
          earned: Number(formatUsdt(clubSummary[2][index])),
          pendingUpgrade: Number(formatUsdt(clubSummary[3][index])),
        })),
        reentryHistory: Array.from(reentryRecords, (record) => ({
          id: Number(record.reentryId),
          positionId: Number(record.positionId),
          date: new Date(Number(record.timestamp) * 1000).toLocaleString(),
          amount: Number(formatUsdt(record.amount)),
          seniorityNumber: Number(record.seniorityNumber),
        })),
        overview: {
          memberId: Number(overview.memberId),
          seniorityNumber: Number(overview.seniorityNumber),
          sponsor: overview.sponsor,
          isRegistered: overview.isRegistered,
          directReferralsCount: Number(overview.directReferralsCount),
          totalTeamCount: Number(overview.totalTeamCount),
          rank: Number(overview.rank),
          currentClub: Number(overview.currentClub),
          directIncome: Number(formatUsdt(overview.directIncome)),
          levelIncome: Number(formatUsdt(overview.levelIncome)),
          singleLegIncome: Number(formatUsdt(overview.singleLegIncome)),
          incomeSharingIncome: Number(formatUsdt(overview.incomeSharingIncome)),
          rankIncome: Number(formatUsdt(overview.rankIncome)),
          globalClubAutoWithdrawIncome: Number(formatUsdt(overview.globalClubAutoWithdrawIncome)),
          globalClub10PercentIncome: Number(formatUsdt(overview.globalClub10PercentIncome)),
          totalEarnedCombined: Number(formatUsdt(overview.totalEarnedCombined)),
          claimableBalance: Number(formatUsdt(overview.claimableBalance)),
          pendingRankRewards: Number(formatUsdt(overview.pendingRankRewards)),
          totalAvailableToWithdraw: Number(formatUsdt(overview.totalAvailableToWithdraw)),
          totalWithdrawn: Number(formatUsdt(overview.totalWithdrawn)),
          reentryReserve: Number(formatUsdt(overview.reentryReserve)),
          reentryCount: Number(overview.reentryCount),
          pendingClubWithdrawal: Number(formatUsdt(overview.pendingClubWithdrawal)),
          qualifiedForClub: overview.qualifiedForClub,
        },
      };
      if (requestId !== refreshRequestId.current) return;
      loadedDataAddress.current = walletAddress;
      setContractData(data);
      setReentryHistory(data.reentryHistory);
      setUser((previous) => ({
        ...previous,
        walletFull: walletAddress,
        walletShort: `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`,
        network: 'BSC Testnet',
        walletBalance: data.walletUsdtBalance,
        bnbBalance: data.walletNativeBalance,
        currentRank: data.overview.rank ? `Rank ${data.overview.rank}` : 'Unranked',
        nextRank: data.overview.rank < 5 ? `Rank ${data.overview.rank + 1}` : 'Maximum Rank',
        rankProgress: 0,
        memberId: data.overview.isRegistered ? `#${data.overview.memberId}` : 'Not registered',
        referralLink: data.overview.isRegistered
          ? `${window.location.origin}/?sponsor=${walletAddress}`
          : '',
      }));
    } catch (error) {
      if (requestId !== refreshRequestId.current) return;
      const message = getErrorMessage(error);
      setChainDataError(message);
      throw error;
    } finally {
      if (requestId === refreshRequestId.current) setChainDataLoading(false);
    }
  }, []);

  const connectWallet = useCallback(async (walletId) => {
    if (!walletId) {
      setWalletPickerOpen(true);
      return false;
    }

    try {
      const selectedWallet = availableWallets.find((wallet) => wallet.id === walletId);
      if (!selectedWallet) throw new Error('Select an available wallet and try again.');
      restoreAttempted.current = true;
      const walletProvider = createProvider(selectedWallet.provider);
      const addresses = await walletProvider.send('eth_requestAccounts', []);
      if (!addresses.length) throw new Error('The wallet did not return an account.');
      setInjectedProvider(selectedWallet.provider);
      setProvider(walletProvider);
      setWalletName(selectedWallet.name);
      setAccount(addresses[0]);
      restoreTransactionHistory(addresses[0]);
      setWalletPickerOpen(false);
      await refreshContractData(addresses[0], walletProvider);
      return true;
    } catch (error) {
      const message = getErrorMessage(error);
      setChainDataError(message);
      showToast(message, 'warning', 'Wallet connection failed');
      return false;
    }
  }, [availableWallets, refreshContractData, restoreTransactionHistory, showToast]);

  const switchToBscTestnet = useCallback(async () => {
    if (!injectedProvider) {
      showToast('No compatible wallet found.', 'warning', 'Wallet unavailable');
      return false;
    }
    try {
      await injectedProvider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x61' }],
      });
      return true;
    } catch (error) {
      const message =
        error?.code === 4902
          ? 'Add BNB Smart Chain Testnet in your wallet, then try switching again.'
          : getErrorMessage(error);
      setChainDataError(message);
      showToast(message, 'warning', 'Network switch failed');
      return false;
    }
  }, [injectedProvider, showToast]);

  const sendContractTransaction = useCallback(
    async (label, send) => {
      if (!provider || !account) {
        showToast('Connect your wallet before submitting a transaction.', 'warning');
        return false;
      }
      setPendingAction(label);
      try {
        let receipt;
        let transaction;
        let networkId;
        try {
          const network = await provider.getNetwork();
          if (network.chainId !== BSC_TESTNET_CHAIN_ID) {
            throw new Error('Switch your wallet to BNB Smart Chain Testnet first.');
          }
          networkId = network.chainId;
          const signer = await provider.getSigner(account);
          if ((await signer.getAddress()).toLowerCase() !== account.toLowerCase()) {
            throw new Error('The connected wallet account changed. Refresh and retry.');
          }
          transaction = await send(signer);
          receipt = await transaction.wait();
          if (!receipt || receipt.status !== 1) {
            throw new Error(`${label} did not confirm successfully.`);
          }
        } catch (error) {
          const message = getErrorMessage(error);
          showToast(message, 'warning', `${label} failed`);
          return false;
        }

        saveConfirmedTransaction(transaction, receipt, label, networkId);
        showToast(`${label} confirmed on BNB Smart Chain Testnet.`, 'success');
        try {
          await refreshContractData(account, provider);
        } catch (error) {
          const message = `Transaction confirmed, but contract data could not be refreshed: ${getErrorMessage(error)}`;
          setChainDataError(message);
          showToast(message, 'warning', 'Refresh failed');
        }
        return true;
      } finally {
        setPendingAction('');
      }
    },
    [account, provider, refreshContractData, saveConfirmedTransaction, showToast]
  );

  const importTransactionByHash = useCallback(
    async (hash) => {
      if (!provider || !account) {
        showToast('Connect the wallet that submitted this transaction first.', 'warning');
        return false;
      }
      if (chainId !== BSC_TESTNET_CHAIN_ID) {
        showToast('Switch your wallet to BNB Smart Chain Testnet first.', 'warning');
        return false;
      }
      if (!/^0x[a-fA-F0-9]{64}$/.test(hash.trim())) {
        showToast('Enter a valid 32-byte transaction hash.', 'warning', 'Invalid transaction hash');
        return false;
      }

      setTransactionLookupLoading(true);
      try {
        const network = await provider.getNetwork();
        if (network.chainId !== BSC_TESTNET_CHAIN_ID) {
          throw new Error('The selected wallet is not connected to BNB Smart Chain Testnet.');
        }
        const transaction = await provider.getTransaction(hash.trim());
        const receipt = await provider.getTransactionReceipt(hash.trim());
        if (!transaction || !receipt) {
          throw new Error('This transaction was not found or is not mined on BNB Testnet.');
        }
        if (transaction.from.toLowerCase() !== account.toLowerCase()) {
          throw new Error('This transaction was not sent by the currently connected wallet.');
        }
        const allowedDestinations = [
          ...Object.values(CONTRACT_ADDRESSES),
          contractData?.tokenAddress,
        ].filter(Boolean);
        if (!transaction.to || !allowedDestinations.some(
          (address) => address.toLowerCase() === transaction.to.toLowerCase()
        )) {
          throw new Error('This transaction is not addressed to a configured CLUB36 contract or its USDT token.');
        }
        if (receipt.status !== 1) {
          throw new Error('This transaction did not confirm successfully.');
        }

        const interfaces = [
          [CONTRACT_ADDRESSES.core, new Interface(CORE_ABI)],
          [CONTRACT_ADDRESSES.club, new Interface(CLUB_ABI)],
          [CONTRACT_ADDRESSES.dashboard, new Interface(DASHBOARD_ABI)],
          [contractData?.tokenAddress, new Interface(ERC20_ABI)],
        ];
        let label = 'Imported contract transaction';
        const targetInterface = interfaces.find(
          ([address]) => address?.toLowerCase() === transaction.to.toLowerCase()
        )?.[1];
        let decoded;
        try {
          decoded = targetInterface?.parseTransaction({
            data: transaction.data,
            value: transaction.value,
          });
        } catch {
          label = `Imported contract call ${transaction.data?.slice(0, 10) || ''}`.trim();
        }
        if (decoded) label = `Imported: ${decoded.name}`;

        let transactionDate = `Block ${receipt.blockNumber}`;
        try {
          const block = await provider.getBlock(receipt.blockNumber);
          if (block) transactionDate = new Date(Number(block.timestamp) * 1000).toLocaleString();
        } catch {
          transactionDate = `Block ${receipt.blockNumber}`;
        }
        saveConfirmedTransaction(transaction, receipt, label, network.chainId, transactionDate);
        try {
          await refreshContractData(account, provider);
          showToast('Confirmed transaction imported and wallet data refreshed.', 'success');
        } catch (error) {
          const message = `Transaction imported, but wallet data could not be refreshed: ${getErrorMessage(error)}`;
          setChainDataError(message);
          showToast(message, 'warning', 'Refresh failed');
        }
        return true;
      } catch (error) {
        const message = getErrorMessage(error);
        setChainDataError(message);
        showToast(message, 'warning', 'Transaction lookup failed');
        return false;
      } finally {
        setTransactionLookupLoading(false);
      }
    },
    [
      account,
      chainId,
      contractData?.tokenAddress,
      provider,
      refreshContractData,
      saveConfirmedTransaction,
      showToast,
    ]
  );

  const refreshCurrentContractData = useCallback(async () => {
    if (!account || !provider) {
      showToast('Connect a wallet before refreshing contract data.', 'warning');
      return false;
    }
    try {
      await refreshContractData(account, provider);
      showToast('Contract data refreshed from the current BSC Testnet block.', 'success');
      return true;
    } catch (error) {
      showToast(getErrorMessage(error), 'warning', 'Refresh failed');
      return false;
    }
  }, [account, provider, refreshContractData, showToast]);

  const registerMember = useCallback(
    async (sponsorAddress) => {
      let sponsor;
      try {
        sponsor = sponsorAddress.trim();
        if (!/^0x[a-fA-F0-9]{40}$/.test(sponsor)) {
          throw new Error('Enter a valid sponsor wallet address.');
        }
        const walletProvider = provider || createProvider();
        const signer = await walletProvider.getSigner(account);
        const { core } = getContractInstances(signer);
        const tokenAddress = await core.usdt();
        const token = new Contract(tokenAddress, ERC20_ABI, signer);
        const fee = parseUnits('36', 18);
        const allowance = await token.allowance(account, CONTRACT_ADDRESSES.core);
        if (allowance < fee) {
          const approved = await sendContractTransaction('USDT approval', (activeSigner) =>
            new Contract(tokenAddress, ERC20_ABI, activeSigner).approve(CONTRACT_ADDRESSES.core, fee)
          );
          if (!approved) return false;
        }
        return sendContractTransaction('CLUB36 registration', (activeSigner) =>
          getContractInstances(activeSigner).core.register(sponsor)
        );
      } catch (error) {
        showToast(getErrorMessage(error), 'warning', 'Registration failed');
        return false;
      }
    },
    [account, provider, sendContractTransaction, showToast]
  );

  const withdrawEarnings = useCallback(
    () =>
      sendContractTransaction('USDT withdrawal', (signer) =>
        getContractInstances(signer).core.withdraw()
      ),
    [sendContractTransaction]
  );

  const claimRankRewards = useCallback(
    () =>
      sendContractTransaction('Rank rewards claim', (signer) =>
        getContractInstances(signer).core.claimRankRewards()
      ),
    [sendContractTransaction]
  );

  const enterClub = useCallback(
    async (clubId, useBalance = false) => {
      try {
        if (useBalance) {
          return await sendContractTransaction(`Club ${clubId} entry`, (signer) =>
            getContractInstances(signer).club.enterClubWithBalance(clubId)
          );
        }
        const signer = await provider.getSigner(account);
        const { core, club } = getContractInstances(signer);
        const [tokenAddress, config] = await Promise.all([
          core.usdt(),
          club.getClubConfig(clubId),
        ]);
        const token = new Contract(tokenAddress, ERC20_ABI, signer);
        const allowance = await token.allowance(account, CONTRACT_ADDRESSES.club);
        if (allowance < config.entry) {
          const approved = await sendContractTransaction('USDT approval', (activeSigner) =>
            new Contract(tokenAddress, ERC20_ABI, activeSigner).approve(
              CONTRACT_ADDRESSES.club,
              config.entry
            )
          );
          if (!approved) return false;
        }
        return await sendContractTransaction(`Club ${clubId} entry`, (activeSigner) =>
          getContractInstances(activeSigner).club.enterClubWithUSDT(clubId)
        );
      } catch (error) {
        showToast(getErrorMessage(error), 'warning', `Club ${clubId} entry failed`);
        return false;
      }
    },
    [account, provider, sendContractTransaction, showToast]
  );

  const claimPendingClubWithdrawal = useCallback(
    () =>
      sendContractTransaction('Pending club withdrawal claim', (signer) =>
        getContractInstances(signer).club.claimPendingClubWithdrawal()
      ),
    [sendContractTransaction]
  );

  const claimPendingUpgrade = useCallback(
    (clubId) =>
      sendContractTransaction(`Club ${clubId} upgrade claim`, (signer) =>
        getContractInstances(signer).club.claimPendingUpgrade(account, clubId)
      ),
    [account, sendContractTransaction]
  );

  const fundBasicReentry = useCallback(
    async (amount = '36', useBalance = false) => {
      try {
        const amountWei = parseUnits(String(amount), 18);
        if (useBalance) {
          return sendContractTransaction('Basic auto re-entry', (signer) =>
            getContractInstances(signer).club.fundReentryFromBalance(amountWei)
          );
        }
        const walletProvider = provider || createProvider();
        const signer = await walletProvider.getSigner(account);
        const { core, club } = getContractInstances(signer);
        const tokenAddress = await core.usdt();
        const token = new Contract(tokenAddress, ERC20_ABI, signer);
        const allowance = await token.allowance(account, CONTRACT_ADDRESSES.club);
        if (allowance < amountWei) {
          const approved = await sendContractTransaction('USDT approval', (activeSigner) =>
            new Contract(tokenAddress, ERC20_ABI, activeSigner).approve(
              CONTRACT_ADDRESSES.club,
              amountWei
            )
          );
          if (!approved) return false;
        }
        return sendContractTransaction('Basic auto re-entry reserve funding', () =>
          club.fundReentryReserve(amountWei)
        );
      } catch (error) {
        showToast(getErrorMessage(error), 'warning', 'Basic auto re-entry failed');
        return false;
      }
    },
    [account, provider, sendContractTransaction, showToast]
  );

  const triggerBasicReentry = useCallback(
    (maxCount = 3) =>
      sendContractTransaction('Execute funded basic auto re-entry', (signer) =>
        getContractInstances(signer).club.triggerAutoReentry(account, maxCount)
      ),
    [account, sendContractTransaction]
  );

  const processStarClubAutoEntries = useCallback(
    () =>
      sendContractTransaction('Star Club FIFO auto-entry processing', (signer) =>
        getContractInstances(signer).club.processClub1AutoEntries(3, 10)
      ),
    [sendContractTransaction]
  );

  useEffect(() => {
    const discovered = [];
    const addProvider = (walletProvider, info = {}, fallbackName) => {
      if (!walletProvider?.request) return;
      const currentIndex = discovered.findIndex((wallet) => wallet.provider === walletProvider);
      const current = currentIndex >= 0 ? discovered[currentIndex] : null;
      const id = info.uuid || info.rdns || current?.id || `injected-${discovered.length + 1}`;
      const wallet = {
        id,
        name: info.name || current?.name || fallbackName || `Injected Wallet ${discovered.length + 1}`,
        rdns: info.rdns || current?.rdns || '',
        provider: walletProvider,
      };
      if (currentIndex >= 0) discovered[currentIndex] = wallet;
      else discovered.push(wallet);
      setAvailableWallets([...discovered]);
    };
    const onAnnounceProvider = (event) => {
      addProvider(event.detail?.provider, event.detail?.info);
    };
    const getLegacyName = (walletProvider, index) => {
      if (walletProvider.isMetaMask) return 'MetaMask';
      if (walletProvider.isCoinbaseWallet) return 'Coinbase Wallet';
      if (walletProvider.isBinance) return 'Binance Wallet';
      if (walletProvider.isTrust) return 'Trust Wallet';
      return `Injected Wallet ${index + 1}`;
    };

    window.addEventListener('eip6963:announceProvider', onAnnounceProvider);
    const injectedProviders = window.ethereum?.providers?.length
      ? window.ethereum.providers
      : window.ethereum
        ? [window.ethereum]
        : [];
    injectedProviders.forEach((walletProvider, index) =>
      addProvider(walletProvider, {}, getLegacyName(walletProvider, index))
    );
    window.dispatchEvent(new Event('eip6963:requestProvider'));
    const discoveryTimer = setTimeout(() => setWalletDiscoveryComplete(true), 500);

    return () => {
      clearTimeout(discoveryTimer);
      window.removeEventListener('eip6963:announceProvider', onAnnounceProvider);
    };
  }, []);

  useEffect(() => {
    if (
      !walletDiscoveryComplete ||
      availableWallets.length !== 1 ||
      injectedProvider ||
      restoreAttempted.current
    ) {
      return undefined;
    }
    restoreAttempted.current = true;
    let active = true;
    const selectedWallet = availableWallets[0];
    const walletProvider = createProvider(selectedWallet.provider);
    walletProvider
      .send('eth_accounts', [])
      .then(async (addresses) => {
        if (!active || !addresses.length) return;
        setInjectedProvider(selectedWallet.provider);
        setProvider(walletProvider);
        setWalletName(selectedWallet.name);
        setAccount(addresses[0]);
        restoreTransactionHistory(addresses[0]);
        await refreshContractData(addresses[0], walletProvider);
      })
      .catch((error) => {
        if (active) setChainDataError(getErrorMessage(error));
      });
    return () => {
      active = false;
    };
  }, [availableWallets, injectedProvider, refreshContractData, restoreTransactionHistory, walletDiscoveryComplete]);

  useEffect(() => {
    if (!injectedProvider?.on) return undefined;
    const walletProvider = createProvider(injectedProvider);
    const onAccountsChanged = (addresses) => {
      if (!addresses.length) {
        clearWallet();
        return;
      }
      setProvider(walletProvider);
      setAccount(addresses[0]);
      restoreTransactionHistory(addresses[0]);
      refreshContractData(addresses[0], walletProvider).catch((error) =>
        setChainDataError(getErrorMessage(error))
      );
    };
    const onChainChanged = () => {
      walletProvider.getNetwork().then((network) => {
        setProvider(walletProvider);
        setChainId(network.chainId);
        if (account) {
          refreshContractData(account, walletProvider).catch((error) =>
            setChainDataError(getErrorMessage(error))
          );
        }
      }).catch((error) => setChainDataError(getErrorMessage(error)));
    };
    injectedProvider.on('accountsChanged', onAccountsChanged);
    injectedProvider.on('chainChanged', onChainChanged);
    return () => {
      injectedProvider.removeListener?.('accountsChanged', onAccountsChanged);
      injectedProvider.removeListener?.('chainChanged', onChainChanged);
    };
  }, [account, clearWallet, injectedProvider, refreshContractData, restoreTransactionHistory]);

  const copyText = useCallback(
    async (text, label = 'Copied to clipboard') => {
      try {
        await navigator.clipboard.writeText(text);
      } catch (error) {
        showToast(`Could not copy to clipboard: ${getErrorMessage(error)}`, 'warning', 'Copy failed');
        return false;
      }
      showToast(label, 'success');
      return true;
    },
    [showToast]
  );

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read', 'info');
  }, [showToast]);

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
      showToast(`${product.name} added to Purchase History (demo).`, 'success');
      return true;
    },
    [user.walletBalance, showToast]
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
        walletName,
        availableWallets,
        walletDiscoveryComplete,
        walletPickerOpen,
        closeWalletPicker: () => setWalletPickerOpen(false),
        account,
        chainId,
        isCorrectNetwork: chainId === BSC_TESTNET_CHAIN_ID,
        contractData,
        chainDataLoading,
        chainDataError,
        pendingAction,
        transactionLookupLoading,
        recentOnchainTransactions,
        connectWallet,
        disconnectWallet: clearWallet,
        switchToBscTestnet,
        refreshContractData: () => refreshContractData(account, provider),
        refreshCurrentContractData,
        importTransactionByHash,
        registerMember,
        withdrawEarnings,
        claimRankRewards,
        enterClub,
        claimPendingClubWithdrawal,
        claimPendingUpgrade,
        fundBasicReentry,
        triggerBasicReentry,
        processStarClubAutoEntries,
        notifications,
        markAllRead,
        reentryHistory,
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
      <WalletPicker
        isOpen={walletPickerOpen}
        wallets={availableWallets}
        discoveryComplete={walletDiscoveryComplete}
        onConnect={connectWallet}
        onClose={() => setWalletPickerOpen(false)}
      />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
