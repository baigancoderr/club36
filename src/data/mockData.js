export const ASSETS = {
  logo: '/assets/aistudio/club36_logo_white___bule_92c0fb48.png',
  bgWaves: '/src/assets/images/hero_bg_waves_1798522826071.jpg',
  sidebarBg: '/src/assets/images/sidebar_neon_bg_1798523828644.jpg',
  trophy: '/src/assets/images/trophy_gold_glow_1798522826517.jpg',
  worldMap: '/src/assets/images/global_world_map_1798522888238.jpg',
  avatar: '/src/assets/images/user_avatar_member_1798522828320.jpg',
  globe: '/src/assets/images/global_holo_globe_1798522827537.jpg',
  giftBox: '/src/assets/images/digital_gift_box_1798522839502.jpg',
  vipShield: '/src/assets/images/product_vip_shield_1798523830962.jpg',
  growthRocket: '/src/assets/images/product_growth_rocket_1798523830711.jpg',
  eliteDiamond: '/src/assets/images/product_elite_diamond_1798523831469.jpg',
  ultimateCrown: '/src/assets/images/product_ultimate_crown_1798523831191.jpg',
  wallet3d: '/src/assets/images/wallet_3d_usdt_1798523833902.jpg',
};

export const INITIAL_USER = {
  username: 'Wallet Member',
  email: '',
  memberId: 'Not registered',
  walletShort: 'Not connected',
  walletFull: '',
  referralLink: '',
  network: 'BSC Testnet',
  currentRank: 'Unranked',
  nextRank: 'Rank 1',
  rankProgress: 0,
  walletBalance: 0,
  bnbBalance: 0,
  bnbUsd: 0,
};

export const INITIAL_NOTIFICATIONS = [];

export const DIGITAL_PRODUCTS = [
  {
    id: 'vip',
    name: 'VIP Access Pass',
    desc: 'Get premium access to exclusive features.',
    price: 50,
    icon: 'shield',
    border: 'cyan',
    perks: ['Priority Matrix Queue', 'VIP Signals Channel', 'Monthly Bonus Draw'],
  },
  {
    id: 'booster',
    name: 'Growth Booster',
    desc: 'Accelerate your team growth.',
    price: 100,
    icon: 'rocket',
    border: 'blue',
    perks: ['Automated Landing Kit', '2x Referral Tracking', 'Team Analytics Suite'],
  },
  {
    id: 'elite',
    name: 'Elite Package',
    desc: 'Unlock higher rewards and benefits.',
    price: 200,
    icon: 'diamond',
    border: 'purple',
    perks: ['Global Pool Eligibility', 'Rank Accelerator Badge', 'Dedicated Mentor Calls'],
  },
  {
    id: 'ultimate',
    name: 'Ultimate Pack',
    desc: 'The complete package for maximum earnings.',
    price: 500,
    icon: 'crown',
    border: 'magenta',
    perks: ['All Elite Benefits', 'Lifetime VIP Renewal', 'Founder Summit Pass'],
  },
];

export const INITIAL_PURCHASES = [
  { id: 'p1', date: 'Nov 30, 2025 • 08:45 PM', product: 'VIP Access Pass', amount: '$50.00', status: 'Completed', hash: '0x3a91...f81c' },
  { id: 'p2', date: 'Nov 28, 2025 • 06:20 PM', product: 'Growth Booster', amount: '$100.00', status: 'Completed', hash: '0x7c12...4b2d' },
  { id: 'p3', date: 'Nov 25, 2025 • 04:15 PM', product: 'Elite Package', amount: '$200.00', status: 'Completed', hash: '0x9e44...8d1a' },
];

export const LOGIN_ACTIVITY = [
  { id: 'l1', device: 'Chrome • Windows 11', location: 'Mumbai, India', ip: '103.24.18.92', time: 'Active now' },
  { id: 'l2', device: 'Safari • iPhone 16 Pro', location: 'Mumbai, India', ip: '103.24.18.94', time: '2 hours ago' },
  { id: 'l3', device: 'Firefox • macOS Sonoma', location: 'Singapore', ip: '128.199.45.10', time: 'Nov 28, 2025' },
];

export const SUPPORT_FAQS = [
  {
    id: 'f1',
    category: 'Account & Wallet',
    question: 'How do I connect or switch my BNB Smart Chain Testnet wallet?',
    answer:
      'Open the wallet dropdown in the top bar, connect a compatible wallet, and switch it to BNB Smart Chain Testnet. Review each transaction in your wallet before confirming it.',
  },
  {
    id: 'f2',
    category: 'Commissions',
    question: 'How are the $36 registration funds distributed across CLUB36?',
    answer:
      'Each $36 USDT registration is split transparently: $17 (47.22%) Direct Referral, $8 (22.22%) Tier 2–15, $4 (11.11%) Single Leg Matrix, $2 (5.56%) Rank Achiever pool, and $5 (13.89%) Global Club.',
  },
  {
    id: 'f3',
    category: 'Single Leg Matrix',
    question: 'How does automatic placement work inside the 20-level matrix?',
    answer:
      'Members entering CLUB36 are automatically placed in chronological order in the single leg structure beneath existing active accounts, enabling downline volume across all 20 levels.',
  },
  {
    id: 'f4',
    category: 'Re-entry',
    question: 'How does Basic Auto Re-entry work?',
    answer:
      'Basic Auto Re-entry is voluntary and uses the on-chain 36 USDT fee. Funding the reserve can execute up to three re-entries per transaction; any remaining funded entries can be triggered separately. It is not a time-based cycle.',
  },
  {
    id: 'f5',
    category: 'Digital Products',
    question: 'Do digital products immediately unlock their perks?',
    answer:
      'Yes. In this dashboard demo, purchasing a package updates your Purchase History and wallet balance immediately so you can preview the full member checkout flow.',
  },
  {
    id: 'f6',
    category: 'Security',
    question: 'How do I enable Two-Factor Authentication (2FA)?',
    answer:
      'Visit Settings → Security Settings to toggle Two-Factor Authentication, rotate your account password, and inspect recent device sign-ins.',
  },
];

export const INITIAL_TICKETS = [
  { id: 'TKT-2041', subject: 'BEP-20 Withdrawal Confirmation', category: 'Wallet', date: 'Nov 29, 2025', status: 'Resolved' },
  { id: 'TKT-2048', subject: 'Rank Achiever Progress Sync', category: 'Ranks', date: 'Nov 30, 2025', status: 'Open' },
  { id: 'TKT-2053', subject: 'VIP Access Pass Renewal Question', category: 'Products', date: 'Dec 01, 2025', status: 'In Progress' },
];
