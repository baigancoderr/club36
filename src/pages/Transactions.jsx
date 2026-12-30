import { Fragment, useState } from 'react';
import { formatUnits } from 'ethers';
import { ExternalLink, Info, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { useApp } from '../context/AppContext';

function formatTransactionUnits(value, unit) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return 'Unavailable';
  return formatUnits(BigInt(value), unit);
}

export default function Transactions() {
  const {
    contractData,
    walletConnected,
    transactionLookupLoading,
    recentOnchainTransactions,
    importTransactionByHash,
    copyText,
  } = useApp();
  const [expandedTransaction, setExpandedTransaction] = useState('');
  const [transactionHash, setTransactionHash] = useState('');

  const handleImportTransaction = async (event) => {
    event.preventDefault();
    const imported = await importTransactionByHash(transactionHash);
    if (imported) setTransactionHash('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Trans"
        titleAccent="actions"
        subtitle="Confirmed transactions submitted through this app on this browser."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={ExternalLink} label="Session Transactions" value={String(recentOnchainTransactions.length)} variant="cyan" />
        <StatCard icon={ExternalLink} label="Wallet USDT" value={`$${(contractData?.walletUsdtBalance ?? 0).toFixed(2)}`} variant="purple" />
        <StatCard icon={ExternalLink} label="Claimable Earnings" value={`$${(contractData?.overview.totalAvailableToWithdraw ?? 0).toFixed(2)}`} variant="cyan" />
        <StatCard icon={ExternalLink} label="Completed Re-entries" value={String(contractData?.overview.reentryCount ?? 0)} variant="purple" />
      </div>

      <form
        onSubmit={handleImportTransaction}
        className="club-card flex flex-col gap-3 p-4 sm:flex-row"
      >
        <label htmlFor="transaction-hash" className="sr-only">
          Existing BSC Testnet transaction hash
        </label>
        <input
          id="transaction-hash"
          type="text"
          value={transactionHash}
          onChange={(event) => setTransactionHash(event.target.value)}
          placeholder="Import an existing BSC Testnet transaction by hash"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border border-[#00A0FF]/35 bg-[#061A52]/80 px-3 py-2 text-xs text-white placeholder-[#9BB4DC] focus:border-[#00E5FF] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!walletConnected || transactionLookupLoading || !transactionHash.trim()}
          className="rounded-xl border border-[#00A0FF]/45 px-4 py-2 text-xs font-semibold text-[#00D9F5] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {transactionLookupLoading ? 'Checking…' : 'Import details'}
        </button>
      </form>

      <SectionCard title="Confirmed On-chain Actions">
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                <th className="py-2.5 pr-3">Time</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Transaction hash</th>
                <th className="py-2.5 px-3">Details</th>
                <th className="py-2.5 pl-3 text-right">Explorer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
              {recentOnchainTransactions.map((transaction) => (
                <Fragment key={transaction.id}>
                  <tr>
                  <td className="py-3 pr-3 text-[#D6E4FF] whitespace-nowrap">{transaction.date}</td>
                  <td className="py-3 px-3 text-white">{transaction.label}</td>
                  <td className="py-3 px-3"><StatusBadge status={transaction.status} /></td>
                  <td className="py-3 px-3 font-mono-num text-[#B8C9E8]">
                    <button
                      type="button"
                      onClick={() => copyText(transaction.hash, 'Transaction hash copied')}
                      className="max-w-40 truncate text-left hover:text-white"
                      title="Copy transaction hash"
                    >
                      {transaction.hash}
                    </button>
                  </td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedTransaction((current) =>
                          current === transaction.hash ? '' : transaction.hash
                        )
                      }
                      aria-expanded={expandedTransaction === transaction.hash}
                      className="text-[#00D9F5] hover:underline"
                    >
                      {expandedTransaction === transaction.hash ? 'Hide' : 'View'}
                    </button>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <a
                      href={`https://testnet.bscscan.com/tx/${transaction.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#00D9F5] hover:underline"
                    >
                      View <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </td>
                  </tr>
                  {expandedTransaction === transaction.hash && (
                  <tr className="bg-white/[0.03]">
                    <td colSpan={6} className="px-4 py-4">
                      <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 xl:grid-cols-3">
                        <div>
                          <dt className="text-[#9BB4DC]">Network</dt>
                          <dd className="mt-1 text-white">
                            {transaction.chainId === 97 ? 'BNB Smart Chain Testnet' : `Chain ID ${transaction.chainId}`}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#9BB4DC]">Block</dt>
                          <dd className="mt-1 text-white">{transaction.blockNumber ?? 'Unavailable'}</dd>
                        </div>
                        <div>
                          <dt className="text-[#9BB4DC]">Nonce</dt>
                          <dd className="mt-1 text-white">{transaction.nonce ?? 'Unavailable'}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-[#9BB4DC]">From</dt>
                          <dd className="mt-1 break-all font-mono-num text-white">{transaction.from || 'Unavailable'}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-[#9BB4DC]">To</dt>
                          <dd className="mt-1 break-all font-mono-num text-white">{transaction.to || 'Unavailable'}</dd>
                        </div>
                        <div>
                          <dt className="text-[#9BB4DC]">Native value</dt>
                          <dd className="mt-1 text-white">
                            {formatTransactionUnits(transaction.value, 'ether')} BNB
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#9BB4DC]">Gas used</dt>
                          <dd className="mt-1 text-white">{transaction.gasUsed ?? 'Unavailable'}</dd>
                        </div>
                        <div>
                          <dt className="text-[#9BB4DC]">Effective gas price</dt>
                          <dd className="mt-1 text-white">
                            {formatTransactionUnits(transaction.effectiveGasPrice, 'gwei')} Gwei
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#9BB4DC]">Contract method selector</dt>
                          <dd className="mt-1 font-mono-num text-white">
                            {transaction.functionSelector || 'Unavailable'}
                          </dd>
                        </div>
                        <div className="sm:col-span-2 xl:col-span-3">
                          <dt className="text-[#9BB4DC]">Transaction hash</dt>
                          <dd className="mt-1 break-all font-mono-num text-white">{transaction.hash}</dd>
                        </div>
                      </dl>
                    </td>
                  </tr>
                  )}
                </Fragment>
              ))}
              {recentOnchainTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#9BB4DC]">
                    No confirmed transactions submitted through this app are saved for this wallet in this browser.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="club-card px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          These details are saved locally for this browser and wallet. Transactions made directly in a wallet or before this history feature was added are not automatically imported; use the block explorer for those transactions.
        </span>
        <ShieldCheck className="w-5 h-5 text-[#00D9F5] shrink-0" />
      </div>
    </div>
  );
}
