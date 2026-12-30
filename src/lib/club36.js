import { BrowserProvider, Contract, formatUnits } from 'ethers';
import CORE_ABI from '../abi/CLUB36Core.json';
import CLUB_ABI from '../abi/CLUB36GlobalClub.json';
import DASHBOARD_ABI from '../abi/CLUB36Dashboard.json';
import ERC20_ABI from '../abi/ERC20.json';

export { CORE_ABI, CLUB_ABI, DASHBOARD_ABI, ERC20_ABI };

export const BSC_TESTNET_CHAIN_ID = 97n;

export const CONTRACT_ADDRESSES = {
  core:
    import.meta.env?.VITE_CLUB36_CORE_ADDRESS ||
    '0xf431739064A2e9d946faD1be0480A2039c1Ec226',
  club:
    import.meta.env?.VITE_CLUB36_GLOBAL_CLUB_ADDRESS ||
    '0xeb89986CFefaaaEb10A670a1732a300b15938dC3',
  dashboard:
    import.meta.env?.VITE_CLUB36_DASHBOARD_ADDRESS ||
    '0x419716Ee0bCc58082e1131f9B299F6fdE8C512Bd',
};

export function createProvider(injectedProvider = window.ethereum) {
  if (!injectedProvider) {
    throw new Error('No compatible wallet found. Install or enable a BSC-compatible wallet.');
  }
  return new BrowserProvider(injectedProvider);
}

export function getContractInstances(providerOrSigner) {
  return {
    core: new Contract(CONTRACT_ADDRESSES.core, CORE_ABI, providerOrSigner),
    club: new Contract(CONTRACT_ADDRESSES.club, CLUB_ABI, providerOrSigner),
    dashboard: new Contract(CONTRACT_ADDRESSES.dashboard, DASHBOARD_ABI, providerOrSigner),
  };
}

export function formatUsdt(value) {
  return formatUnits(value ?? 0n, 18);
}

export function getErrorMessage(error) {
  return (
    error?.shortMessage ||
    error?.reason ||
    error?.info?.error?.message ||
    error?.message ||
    'The wallet request failed. Please try again.'
  );
}
