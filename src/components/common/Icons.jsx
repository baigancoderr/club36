import { ASSETS } from '../../data/mockData';

// Real 3D generated image emblems + glossy neon SVG emblems matching CLUB36 visual references

export function RankShield({ variant = 'gold', size = 72 }) {
  if (variant === 'gold') {
    return (
      <img
        src={ASSETS.vipShield}
        alt="Director Rank Shield"
        style={{ width: size, height: size }}
        className="object-contain rounded-lg club-blend-image select-none shrink-0"
        referrerPolicy="no-referrer"
      />
    );
  }

  const palettes = {
    silver: { outer: '#E2E8F0', outer2: '#64748B', inner: '#1E293B', icon: '#F8FAFC', glow: 'rgba(203,213,225,0.55)' },
    blue: { outer: '#67E8F9', outer2: '#1D4ED8', inner: '#0B245B', icon: '#E0F2FE', glow: 'rgba(0,217,245,0.65)' },
    purple: { outer: '#F0ABFC', outer2: '#7829FF', inner: '#211254', icon: '#FDE047', glow: 'rgba(213,28,255,0.68)' },
    cyan: { outer: '#00F5FF', outer2: '#2563EB', inner: '#07225B', icon: '#FDE047', glow: 'rgba(0,229,255,0.72)' },
  };
  const p = palettes[variant] || palettes.blue;
  const uid = `shield-${variant}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 88"
      fill="none"
      className="shrink-0"
      style={{ filter: `drop-shadow(0 0 14px ${p.glow})` }}
    >
      <defs>
        <linearGradient id={`${uid}-o`} x1="12" y1="6" x2="68" y2="82" gradientUnits="userSpaceOnUse">
          <stop stopColor={p.outer} />
          <stop offset="1" stopColor={p.outer2} />
        </linearGradient>
        <linearGradient id={`${uid}-i`} x1="40" y1="12" x2="40" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor={p.inner} />
          <stop offset="1" stopColor="#040E2E" />
        </linearGradient>
      </defs>
      <path d="M40 4L72 16V42C72 61.5 58 75.8 40 84C22 75.8 8 61.5 8 42V16L40 4Z" fill={`url(#${uid}-o)`} />
      <path d="M40 12L64 21V42C64 57 53.5 68.5 40 75C26.5 68.5 16 57 16 42V21L40 12Z" fill={`url(#${uid}-i)`} />
      <path d="M40 12L64 21V36L16 44V21L40 12Z" fill="rgba(255,255,255,0.08)" />
      {variant === 'silver' || variant === 'blue' ? (
        <path
          d="M40 27L44.2 35.6L53.6 37L46.8 43.6L48.4 53L40 48.5L31.6 53L33.2 43.6L26.4 37L35.8 35.6L40 27Z"
          fill={p.icon}
        />
      ) : (
        <path
          d="M25 50L28 33L35 40L40 29L45 40L52 33L55 50H25ZM26 53H54V57H26V53Z"
          fill={p.icon}
        />
      )}
    </svg>
  );
}

export function ProductEmblem({ type = 'shield', size = 96 }) {
  const srcMap = {
    shield: { src: ASSETS.vipShield, alt: 'VIP Access Pass' },
    rocket: { src: ASSETS.growthRocket, alt: 'Growth Booster' },
    diamond: { src: ASSETS.eliteDiamond, alt: 'Elite Package' },
    crown: { src: ASSETS.ultimateCrown, alt: 'Ultimate Pack' },
  };
  const item = srcMap[type] || srcMap.shield;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center shrink-0"
    >
      <img
        src={item.src}
        alt={item.alt}
        className="w-full h-full object-contain club-blend-image select-none"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

export function UsdtBadge({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      style={{ filter: 'drop-shadow(0 0 8px rgba(16,185,129,0.55))' }}
    >
      <circle cx="20" cy="20" r="19" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.5" />
      <path d="M22.2 21.4V21.4C22.1 21.4 21.4 21.5 20 21.5C18.8 21.5 18 21.4 17.7 21.4C13.8 21.2 10.9 20.4 10.9 19.5C10.9 18.6 13.8 17.8 17.7 17.6V20.6C18 20.6 18.8 20.7 20 20.7C21.4 20.7 22.1 20.6 22.2 20.6V17.6C26.1 17.8 29 18.6 29 19.5C29 20.4 26.1 21.2 22.2 21.4ZM22.2 17.3V14.7H27.7V11H12.3V14.7H17.7V17.3C13.2 17.5 9.8 18.4 9.8 19.6C9.8 20.8 13.2 21.7 17.7 21.9V30H22.2V21.9C26.7 21.7 30.1 20.8 30.1 19.6C30.1 18.4 26.7 17.5 22.2 17.3Z" fill="white" />
    </svg>
  );
}

export function BnbBadge({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      style={{ filter: 'drop-shadow(0 0 8px rgba(250,204,21,0.5))' }}
    >
      <circle cx="20" cy="20" r="19" fill="#0B132B" stroke="#FACC15" strokeWidth="1.5" />
      <path d="M20 9L24.5 13.5L22.2 15.8L20 13.6L17.8 15.8L15.5 13.5L20 9ZM13.5 15.5L15.8 17.8L13.5 20L15.8 22.2L13.5 24.5L9 20L13.5 15.5ZM26.5 15.5L31 20L26.5 24.5L24.2 22.2L26.5 20L24.2 17.8L26.5 15.5ZM20 17.2L22.8 20L20 22.8L17.2 20L20 17.2ZM20 26.4L22.2 24.2L24.5 26.5L20 31L15.5 26.5L17.8 24.2L20 26.4Z" fill="#FACC15" />
    </svg>
  );
}

export function CountryFlag({ code }) {
  if (code === 'IN') {
    return (
      <svg width="26" height="18" viewBox="0 0 26 18" className="rounded-sm shrink-0">
        <rect width="26" height="6" fill="#FF9933" />
        <rect y="6" width="26" height="6" fill="#FFFFFF" />
        <rect y="12" width="26" height="6" fill="#138808" />
        <circle cx="13" cy="9" r="2.2" fill="#000080" />
      </svg>
    );
  }
  if (code === 'US') {
    return (
      <svg width="26" height="18" viewBox="0 0 26 18" className="rounded-sm shrink-0">
        <rect width="26" height="18" fill="#B22234" />
        <rect y="2.6" width="26" height="2.6" fill="#FFF" />
        <rect y="7.8" width="26" height="2.6" fill="#FFF" />
        <rect y="13" width="26" height="2.6" fill="#FFF" />
        <rect width="11" height="10" fill="#3C3B6E" />
      </svg>
    );
  }
  if (code === 'ID') {
    return (
      <svg width="26" height="18" viewBox="0 0 26 18" className="rounded-sm shrink-0">
        <rect width="26" height="9" fill="#CE1126" />
        <rect y="9" width="26" height="9" fill="#FFFFFF" />
      </svg>
    );
  }
  if (code === 'BR') {
    return (
      <svg width="26" height="18" viewBox="0 0 26 18" className="rounded-sm shrink-0">
        <rect width="26" height="18" fill="#009B3A" />
        <polygon points="13,2 23,9 13,16 3,9" fill="#FEDF00" />
        <circle cx="13" cy="9" r="3.4" fill="#002776" />
      </svg>
    );
  }
  return (
    <svg width="26" height="18" viewBox="0 0 26 18" className="rounded-sm shrink-0">
      <rect width="8.7" height="18" fill="#008751" />
      <rect x="8.7" width="8.6" height="18" fill="#FFFFFF" />
      <rect x="17.3" width="8.7" height="18" fill="#008751" />
    </svg>
  );
}

export function ReferralPeopleGraphic() {
  return (
    <svg width="136" height="112" viewBox="0 0 132 108" fill="none" style={{ filter: 'drop-shadow(0 0 20px rgba(0,217,245,0.58))' }}>
      <defs>
        <linearGradient id="rp-grad" x1="20" y1="12" x2="110" y2="92">
          <stop stopColor="#A5F3FC" />
          <stop offset="0.48" stopColor="#0891FF" />
          <stop offset="1" stopColor="#9333EA" />
        </linearGradient>
        <linearGradient id="rp-ring" x1="16" y1="80" x2="116" y2="94">
          <stop stopColor="#00F0FF" />
          <stop offset="1" stopColor="#E879F9" />
        </linearGradient>
      </defs>
      <ellipse cx="66" cy="84" rx="50" ry="13" fill="rgba(0,210,255,0.22)" stroke="url(#rp-ring)" strokeWidth="2.8" />
      <ellipse cx="66" cy="84" rx="34" ry="7" fill="rgba(168,85,247,0.34)" />
      <circle cx="40" cy="40" r="10.5" fill="url(#rp-grad)" opacity="0.9" />
      <path d="M24 72C24 61 31 54 40 54C49 54 56 61 56 72V76H24V72Z" fill="url(#rp-grad)" opacity="0.88" />
      <circle cx="92" cy="40" r="10.5" fill="url(#rp-grad)" opacity="0.9" />
      <path d="M76 72C76 61 83 54 92 54C101 54 108 61 108 72V76H76V72Z" fill="url(#rp-grad)" opacity="0.88" />
      <circle cx="66" cy="27" r="14" fill="url(#rp-grad)" />
      <path d="M44 74C44 59 53.5 48 66 48C78.5 48 88 59 88 74V80H44V74Z" fill="url(#rp-grad)" />
    </svg>
  );
}

export function ReentryCycleGraphic() {
  return (
    <svg width="118" height="118" viewBox="0 0 112 112" fill="none" style={{ filter: 'drop-shadow(0 0 22px rgba(0,229,255,0.62))' }}>
      <defs>
        <linearGradient id="re-g" x1="16" y1="16" x2="96" y2="96">
          <stop stopColor="#67E8F9" />
          <stop offset="0.55" stopColor="#087BFF" />
          <stop offset="1" stopColor="#D51CFF" />
        </linearGradient>
      </defs>
      <circle cx="56" cy="56" r="46" stroke="url(#re-g)" strokeWidth="2.5" strokeOpacity="0.55" />
      <ellipse cx="56" cy="56" rx="48" ry="20" transform="rotate(-24 56 56)" stroke="#00F0FF" strokeWidth="2" strokeOpacity="0.65" />
      <path d="M35 46A24 24 0 0 1 78 44" stroke="url(#re-g)" strokeWidth="8.5" strokeLinecap="round" />
      <polygon points="82,36 82,52 68,48" fill="#00F0FF" />
      <path d="M77 66A24 24 0 0 1 34 68" stroke="url(#re-g)" strokeWidth="8.5" strokeLinecap="round" />
      <polygon points="30,76 30,60 44,64" fill="#3B82F6" />
    </svg>
  );
}

export function Wallet3DIcon({ size = 96 }) {
  return (
    <img
      src={ASSETS.wallet3d}
      alt="3D Crypto Wallet"
      style={{ width: size, height: size }}
      className="object-contain club-blend-image select-none shrink-0"
      referrerPolicy="no-referrer"
    />
  );
}
