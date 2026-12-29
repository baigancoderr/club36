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
  username: 'Elder Bhau',
  email: 'elderbhau@gmail.com',
  memberId: '#12345',
  walletShort: '0x7f3a...9e2b',
  walletFull: '0x7f3a48c9d2e5b1f09a4c6e8b3d2f1a5c7e909e2b',
  referralLink: 'https://club36.io/ref/7f3a9e2b',
  network: 'BEP-20',
  currentRank: 'Manager',
  nextRank: 'Director',
  rankProgress: 68,
  walletBalance: 245.8,
  bnbBalance: 0.125,
  bnbUsd: 45.32,
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Direct Referral Commission',
    message: 'You earned $17.00 USDT from 0x9a1b...4f7c.',
    time: '12 mins ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Single Leg Matrix Placement',
    message: 'New member placed at Level 1 beneath #12345.',
    time: '48 mins ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Re-entry Window Reminder',
    message: 'Next re-entry cycle available in 2d 6h 32m.',
    time: '3 hours ago',
    unread: true,
  },
];

export const INCOME_SERIES = {
  '7D': [
    { date: 'Nov 25', income: 72.4 },
    { date: 'Nov 26', income: 105.2 },
    { date: 'Nov 27', income: 88.6 },
    { date: 'Nov 28', income: 134.8 },
    { date: 'Nov 29', income: 171.3 },
    { date: 'Nov 30', income: 162.5 },
    { date: 'Dec 01', income: 124.9 },
  ],
  '30D': [
    { date: 'Nov 02', income: 48.0 },
    { date: 'Nov 07', income: 92.5 },
    { date: 'Nov 12', income: 118.2 },
    { date: 'Nov 17', income: 145.6 },
    { date: 'Nov 22', income: 160.1 },
    { date: 'Nov 27', income: 192.4 },
    { date: 'Dec 01', income: 245.8 },
  ],
  '90D': [
    { date: 'Sep 10', income: 310 },
    { date: 'Sep 25', income: 420 },
    { date: 'Oct 10', income: 515 },
    { date: 'Oct 25', income: 680 },
    { date: 'Nov 10', income: 890 },
    { date: 'Nov 25', income: 1110 },
    { date: 'Dec 01', income: 1248.5 },
  ],
  All: [
    { date: 'Q1', income: 410 },
    { date: 'Q2', income: 825 },
    { date: 'Q3', income: 1490 },
    { date: 'Q4', income: 2380 },
  ],
};

export const INCOME_BREAKDOWN = [
  { name: 'Direct Income', pct: 47.22, amount: 589.5, color: '#00D9F5' },
  { name: 'Tier Income', pct: 22.22, amount: 277.5, color: '#175BFF' },
  { name: 'Single Leg', pct: 11.11, amount: 138.5, color: '#7829FF' },
  { name: 'Rank Income', pct: 5.56, amount: 69.4, color: '#D51CFF' },
  { name: 'Global Club', pct: 13.89, amount: 173.6, color: '#0095FF' },
];

export const RECENT_ACTIVITY = [
  {
    id: 'act1',
    type: 'Registration',
    iconType: 'user',
    member: '0x7f3a...9e2b',
    date: 'Dec 01, 2025 • 10:24 AM',
    status: 'Success',
    amount: '$36.00',
  },
  {
    id: 'act2',
    type: 'Direct Referral Commission',
    iconType: 'coins',
    member: '0x9a1b...4f7c',
    date: 'Nov 30, 2025 • 06:18 PM',
    status: 'Success',
    amount: '$17.00',
  },
  {
    id: 'act3',
    type: 'Global Club Placement',
    iconType: 'globe',
    member: '0x5c3d...8a6e',
    date: 'Nov 29, 2025 • 04:12 PM',
    status: 'Success',
    amount: '$5.00',
  },
  {
    id: 'act4',
    type: 'Re-entry',
    iconType: 'refresh',
    member: '0x8b2f...1d9e',
    date: 'Nov 28, 2025 • 08:30 PM',
    status: 'Success',
    amount: '$36.00',
  },
  {
    id: 'act5',
    type: 'Matrix Commission',
    iconType: 'grid',
    member: '0x4d7e...6f3a',
    date: 'Nov 27, 2025 • 02:15 PM',
    status: 'Success',
    amount: '$4.00',
  },
];

export const REFERRAL_GROWTH = {
  '7D': [
    { date: 'Nov 25', count: 10 },
    { date: 'Nov 26', count: 14 },
    { date: 'Nov 27', count: 11 },
    { date: 'Nov 28', count: 17 },
    { date: 'Nov 29', count: 22 },
    { date: 'Nov 30', count: 21 },
    { date: 'Dec 01', count: 24 },
  ],
  '30D': [
    { date: 'Nov 02', count: 4 },
    { date: 'Nov 07', count: 8 },
    { date: 'Nov 12', count: 11 },
    { date: 'Nov 17', count: 15 },
    { date: 'Nov 22', count: 18 },
    { date: 'Nov 27', count: 21 },
    { date: 'Dec 01', count: 24 },
  ],
  '90D': [
    { date: 'Sep 15', count: 2 },
    { date: 'Oct 01', count: 6 },
    { date: 'Oct 15', count: 10 },
    { date: 'Nov 01', count: 15 },
    { date: 'Nov 15', count: 20 },
    { date: 'Dec 01', count: 24 },
  ],
  All: [
    { date: 'Aug', count: 3 },
    { date: 'Sep', count: 8 },
    { date: 'Oct', count: 14 },
    { date: 'Nov', count: 20 },
    { date: 'Dec', count: 24 },
  ],
};

export const REFERRAL_ROWS = [
  { id: 'r1', memberId: '0x7f3a...9e2b', date: 'Dec 01, 2025 • 10:24 AM', status: 'Active', level: 'Level 1', earnings: '$17.00' },
  { id: 'r2', memberId: '0x9a1b...4f7c', date: 'Nov 30, 2025 • 06:18 PM', status: 'Active', level: 'Level 2', earnings: '$8.00' },
  { id: 'r3', memberId: '0x5c3d...8a6e', date: 'Nov 29, 2025 • 04:12 PM', status: 'Active', level: 'Level 3', earnings: '$8.00' },
  { id: 'r4', memberId: '0x8b2f...1d9e', date: 'Nov 28, 2025 • 08:30 PM', status: 'Active', level: 'Level 1', earnings: '$17.00' },
  { id: 'r5', memberId: '0x4d7e...6f3a', date: 'Nov 27, 2025 • 07:45 PM', status: 'Active', level: 'Level 2', earnings: '$8.00' },
  { id: 'r6', memberId: '0x2e9b...7c1f', date: 'Nov 25, 2025 • 03:20 PM', status: 'Inactive', level: 'Level 1', earnings: '$0.00' },
  { id: 'r7', memberId: '0x1f8a...3d5e', date: 'Nov 22, 2025 • 11:05 AM', status: 'Active', level: 'Level 1', earnings: '$17.00' },
  { id: 'r8', memberId: '0x6a4b...9e7d', date: 'Nov 20, 2025 • 05:42 PM', status: 'Inactive', level: 'Level 2', earnings: '$0.00' },
];

export const TEAM_DISTRIBUTION = [
  { name: 'Level 1', count: 1876, pct: 21.9, color: '#00D9F5' },
  { name: 'Level 2-5', count: 2315, pct: 27.1, color: '#7829FF' },
  { name: 'Level 6-10', count: 1842, pct: 21.5, color: '#00B8FF' },
  { name: 'Level 11-15', count: 1398, pct: 16.3, color: '#D51CFF' },
  { name: 'Level 16-20', count: 1130, pct: 13.2, color: '#175BFF' },
];

export const TEAM_BRANCHES = [
  { id: 'b1', handle: '0x9a1b...4f7c', count: 1245, active: 1210, children: 3 },
  { id: 'b2', handle: '0x5c3d...8a6e', count: 1180, active: 1152, children: 3 },
  { id: 'b3', handle: '0x8b2f...1d9e', count: 1156, active: 1120, children: 3 },
  { id: 'b4', handle: '0x4d7e...6f3a', count: 1132, active: 1105, children: 3 },
  { id: 'b5', handle: '0x2e9b...7c1f', count: 1042, active: 1018, children: 3 },
];

export const TEAM_ROWS = [
  { id: 't1', memberId: '0x7f3a...9e2b', date: 'Dec 01, 2025 • 10:24 AM', level: 'Level 1', rank: 'Director', status: 'Active' },
  { id: 't2', memberId: '0x9a1b...4f7c', date: 'Nov 30, 2025 • 06:18 PM', level: 'Level 2', rank: 'Manager', status: 'Active' },
  { id: 't3', memberId: '0x5c3d...8a6e', date: 'Nov 29, 2025 • 04:12 PM', level: 'Level 3', rank: 'Executive', status: 'Active' },
  { id: 't4', memberId: '0x8b2f...1d9e', date: 'Nov 28, 2025 • 08:30 PM', level: 'Level 1', rank: 'Manager', status: 'Active' },
  { id: 't5', memberId: '0x4d7e...6f3a', date: 'Nov 27, 2025 • 07:45 PM', level: 'Level 2', rank: 'Executive', status: 'Active' },
  { id: 't6', memberId: '0x3b7c...8f2a', date: 'Nov 26, 2025 • 01:12 PM', level: 'Level 4', rank: 'Member', status: 'Active' },
  { id: 't7', memberId: '0x7c1d...2a9e', date: 'Nov 24, 2025 • 09:50 AM', level: 'Level 5', rank: 'Member', status: 'Inactive' },
];

export const COMMISSIONS_SERIES = {
  '7D': [
    { date: 'Nov 25', value: 152.0 },
    { date: 'Nov 26', value: 218.5 },
    { date: 'Nov 27', value: 196.2 },
    { date: 'Nov 28', value: 274.0 },
    { date: 'Nov 29', value: 338.4 },
    { date: 'Nov 30', value: 362.8 },
    { date: 'Dec 01', value: 289.0 },
  ],
  '30D': [
    { date: 'Nov 02', value: 120 },
    { date: 'Nov 08', value: 185 },
    { date: 'Nov 14', value: 245 },
    { date: 'Nov 20', value: 310 },
    { date: 'Nov 26', value: 350 },
    { date: 'Dec 01', value: 362.8 },
  ],
  '90D': [
    { date: 'Sep', value: 290 },
    { date: 'Oct', value: 412 },
    { date: 'Nov', value: 546 },
    { date: 'Dec', value: 362.8 },
  ],
  All: [
    { date: 'Q1', value: 210 },
    { date: 'Q2', value: 380 },
    { date: 'Q3', value: 640 },
    { date: 'Q4', value: 1248.5 },
  ],
};

export const COMMISSION_BREAKDOWN = [
  { name: 'Direct Income', pct: 47.22, amount: 589.5, color: '#00D9F5' },
  { name: 'Tier Income', pct: 22.22, amount: 277.5, color: '#175BFF' },
  { name: 'Matrix Income', pct: 11.11, amount: 138.5, color: '#7829FF' },
  { name: 'Rank Income', pct: 5.56, amount: 69.4, color: '#D51CFF' },
  { name: 'Global Club', pct: 13.89, amount: 173.6, color: '#00A3FF' },
];

export const COMMISSION_ROWS = [
  { id: 'c1', date: 'Dec 01, 2025 • 10:24 AM', type: 'Direct Income', amount: 17.0, status: 'Completed', hash: '0x71a2...9f3e' },
  { id: 'c2', date: 'Nov 30, 2025 • 06:18 PM', type: 'Tier Commission', amount: 8.0, status: 'Completed', hash: '0x9b1c...7d4f' },
  { id: 'c3', date: 'Nov 29, 2025 • 04:12 PM', type: 'Matrix Income', amount: 4.0, status: 'Completed', hash: '0x5f3d...6a1e' },
  { id: 'c4', date: 'Nov 28, 2025 • 08:30 PM', type: 'Rank Income', amount: 2.0, status: 'Completed', hash: '0x8e1f...2c7b' },
  { id: 'c5', date: 'Nov 27, 2025 • 07:45 PM', type: 'Global Club', amount: 5.0, status: 'Completed', hash: '0x4d7e...9b6a' },
  { id: 'c6', date: 'Nov 26, 2025 • 03:15 PM', type: 'Direct Income', amount: 17.0, status: 'Pending', hash: '0x2a8c...5e1d' },
  { id: 'c7', date: 'Nov 25, 2025 • 11:02 AM', type: 'Tier Commission', amount: 8.0, status: 'Completed', hash: '0x6c9f...3b2a' },
];

export const MATRIX_ACTIVITY = [
  { id: 'm1', label: 'New Member Joined', time: '2 mins ago', detail: 'Placed under Level 1 • #12345' },
  { id: 'm2', label: 'Matrix Commission Credited', time: '5 mins ago', detail: '+$4.00 USDT to wallet' },
  { id: 'm3', label: 'New Member Joined', time: '12 mins ago', detail: 'Placed under Level 2 • #12489' },
  { id: 'm4', label: 'Matrix Commission Credited', time: '15 mins ago', detail: '+$4.00 USDT to wallet' },
  { id: 'm5', label: 'New Member Joined', time: '20 mins ago', detail: 'Placed under Level 3 • #12504' },
];

export const MATRIX_LEVEL_DETAILS = [
  { level: 1, label: 'Level 1', members: 18, active: 18, target: 20, earning: '$72.00' },
  { level: 2, label: 'Level 2', members: 36, active: 34, target: 50, earning: '$104.50' },
  { level: 3, label: 'Level 3', members: 54, active: 50, target: 100, earning: '$96.00' },
  { level: 4, label: 'Level 4', members: 68, active: 64, target: 200, earning: '$82.00' },
  { level: 5, label: 'Level 5', members: 42, active: 40, target: 300, earning: '$44.00' },
  { level: 20, label: 'Level 20', members: 38, active: 36, target: 1000, earning: '$30.00' },
];

export const RANK_LEVELS = [
  { id: 'executive', name: 'Executive', bonus: '$40', requirement: '1,000 Team Members', color: 'silver', unlocked: true },
  { id: 'manager', name: 'Manager', bonus: '$60', requirement: '5,000 Team Members', color: 'blue', unlocked: true },
  { id: 'director', name: 'Director', bonus: '$100', requirement: '12,000 Team Members', color: 'gold', current: true, unlocked: false },
  { id: 'president', name: 'President', bonus: '$150', requirement: '25,000 Team Members', color: 'purple', unlocked: false },
  { id: 'ambassador', name: 'Ambassador', bonus: '$200', requirement: '50,000 Team Members', color: 'cyan', unlocked: false },
];

export const RANK_LEADERBOARD = [
  { pos: 1, id: '0x7f3a...9e2b', rank: 'Director', team: '8,561', earnings: '$1,248.50', medal: 'gold' },
  { pos: 2, id: '0x9a1b...4f7c', rank: 'Manager', team: '6,320', earnings: '$982.40', medal: 'silver' },
  { pos: 3, id: '0x5c3d...8a6e', rank: 'President', team: '5,210', earnings: '$761.20', medal: 'bronze' },
  { pos: 4, id: '0x8b2f...1d9e', rank: 'Ambassador', team: '4,987', earnings: '$693.30', medal: null },
  { pos: 5, id: '0x4d7e...6f3a', rank: 'Director', team: '4,210', earnings: '$628.75', medal: null },
];

export const GLOBAL_REGIONS = [
  { name: 'Asia', pct: 42.5, color: '#00D9F5' },
  { name: 'Europe', pct: 28.3, color: '#0095FF' },
  { name: 'North America', pct: 16.7, color: '#7829FF' },
  { name: 'South America', pct: 7.2, color: '#F59E0B' },
  { name: 'Africa', pct: 4.1, color: '#10B981' },
  { name: 'Others', pct: 1.2, color: '#D51CFF' },
];

export const TOP_COUNTRIES = [
  { pos: 1, code: 'IN', name: 'India', pct: 42.5, members: '105,719' },
  { pos: 2, code: 'US', name: 'USA', pct: 16.8, members: '41,790' },
  { pos: 3, code: 'ID', name: 'Indonesia', pct: 8.9, members: '22,139' },
  { pos: 4, code: 'BR', name: 'Brazil', pct: 6.7, members: '16,666' },
  { pos: 5, code: 'NG', name: 'Nigeria', pct: 5.4, members: '13,432' },
];

export const INITIAL_REENTRY_HISTORY = [
  { id: 're1', date: 'Nov 01, 2025 • 09:24 AM', amount: '$25.00', status: 'Completed', hash: '0x8a4d...21f9' },
  { id: 're2', date: 'Oct 01, 2025 • 08:15 AM', amount: '$25.00', status: 'Completed', hash: '0x5c2e...98a4' },
  { id: 're3', date: 'Sep 01, 2025 • 07:12 AM', amount: '$25.00', status: 'Completed', hash: '0x1d7b...44c2' },
];

export const INITIAL_TRANSACTIONS = [
  { id: 'tx1', date: 'Nov 28, 2025 • 10:24 AM', type: 'Commission', amount: 17.0, positive: true, status: 'Completed', hash: '0x7f3a...9e2b' },
  { id: 'tx2', date: 'Nov 27, 2025 • 06:18 PM', type: 'Withdrawal', amount: 36.0, positive: false, status: 'Completed', hash: '0x9a1b...4f7c' },
  { id: 'tx3', date: 'Nov 26, 2025 • 04:12 PM', type: 'Re-entry', amount: 25.0, positive: false, status: 'Completed', hash: '0x5c3d...8a6e' },
  { id: 'tx4', date: 'Nov 25, 2025 • 11:20 AM', type: 'Deposit', amount: 100.0, positive: true, status: 'Completed', hash: '0x8b2f...1d9e' },
  { id: 'tx5', date: 'Nov 24, 2025 • 09:30 PM', type: 'Referral Bonus', amount: 8.0, positive: true, status: 'Completed', hash: '0x4d7e...6f3a' },
  { id: 'tx6', date: 'Nov 23, 2025 • 07:15 PM', type: 'Withdrawal', amount: 25.0, positive: false, status: 'Completed', hash: '0x2e9b...7c1f' },
  { id: 'tx7', date: 'Nov 22, 2025 • 05:42 PM', type: 'Other', amount: 12.0, positive: true, status: 'Completed', hash: '0x1f8a...3d5e' },
  { id: 'tx8', date: 'Nov 21, 2025 • 03:21 PM', type: 'Deposit', amount: 50.0, positive: true, status: 'Completed', hash: '0x6a4b...9e7d' },
  { id: 'tx9', date: 'Nov 19, 2025 • 12:04 PM', type: 'Withdrawal', amount: 40.0, positive: false, status: 'Pending', hash: '0x3b7c...2e4f' },
  { id: 'tx10', date: 'Nov 16, 2025 • 09:14 AM', type: 'Deposit', amount: 75.0, positive: true, status: 'Failed', hash: '0x9e5d...1c8a' },
];

export const WALLET_SERIES = {
  '7D': [
    { date: 'Nov 25', balance: 100 },
    { date: 'Nov 26', balance: 142 },
    { date: 'Nov 27', balance: 122 },
    { date: 'Nov 28', balance: 170 },
    { date: 'Nov 29', balance: 208 },
    { date: 'Nov 30', balance: 202 },
    { date: 'Dec 01', balance: 245.8 },
  ],
  '30D': [
    { date: 'Nov 02', balance: 68 },
    { date: 'Nov 09', balance: 112 },
    { date: 'Nov 16', balance: 158 },
    { date: 'Nov 23', balance: 194 },
    { date: 'Dec 01', balance: 245.8 },
  ],
  '90D': [
    { date: 'Sep', balance: 85 },
    { date: 'Oct', balance: 162 },
    { date: 'Nov', balance: 215 },
    { date: 'Dec', balance: 245.8 },
  ],
  All: [
    { date: 'Q1', balance: 50 },
    { date: 'Q2', balance: 120 },
    { date: 'Q3', balance: 188 },
    { date: 'Q4', balance: 245.8 },
  ],
};

export const INITIAL_WALLET_ACTIVITY = [
  { id: 'wa1', type: 'deposit', label: 'Deposit of 100 USDT', date: 'Nov 30, 2025 • 09:24 AM', status: 'Completed' },
  { id: 'wa2', type: 'withdraw', label: 'Withdrawal of 36 USDT', date: 'Nov 29, 2025 • 07:12 PM', status: 'Completed' },
  { id: 'wa3', type: 'deposit', label: 'Deposit of 50 USDT', date: 'Nov 28, 2025 • 05:30 PM', status: 'Completed' },
  { id: 'wa4', type: 'swap', label: 'Swap 25 USDT to BNB', date: 'Nov 27, 2025 • 03:20 PM', status: 'Completed' },
];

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
    question: 'How do I connect or switch my BEP-20 wallet in CLUB36?',
    answer:
      'Open the wallet dropdown in the top bar or navigate to Settings → Wallet & Network. Make sure your wallet is configured on BNB Smart Chain (BEP-20) before confirming any simulated transaction.',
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
    question: 'When can I trigger my next Re-entry cycle?',
    answer:
      'Re-entry cycles open every 30 days at a fee of $25.00 USDT per cycle, up to 3 active cycles. Re-entering preserves your current position, team tree, and commission eligibility.',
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
