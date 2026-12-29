import { ArrowUp } from 'lucide-react';

export default function StatCard({
  icon: Icon,
  imgSrc,
  imgAlt = '',
  label,
  value,
  subValue,
  trend,
  variant = 'cyan',
  iconColor,
  onClick,
  children,
}) {
  const cardClass =
    variant === 'purple'
      ? 'club-stat-purple'
      : variant === 'gold'
      ? 'club-stat-gold'
      : 'club-stat-cyan';

  const badgeBg =
    variant === 'purple'
      ? 'bg-gradient-to-br from-[#A855F7]/35 via-[#7829FF]/25 to-[#D51CFF]/35 border-[#E879F9]/75 text-[#F5D0FE] shadow-[0_0_20px_rgba(213,28,255,0.45),inset_0_2px_6px_rgba(255,255,255,0.22)]'
      : variant === 'gold'
      ? 'bg-gradient-to-br from-[#FEF08A]/35 via-[#F59E0B]/25 to-[#D97706]/35 border-[#FACC15]/80 text-[#FEF08A] shadow-[0_0_20px_rgba(250,204,21,0.45),inset_0_2px_6px_rgba(255,255,255,0.25)]'
      : 'bg-gradient-to-br from-[#67E8F9]/35 via-[#00B8FF]/25 to-[#175BFF]/35 border-[#00F0FF]/80 text-[#A5F3FC] shadow-[0_0_20px_rgba(0,229,255,0.45),inset_0_2px_6px_rgba(255,255,255,0.25)]';

  return (
    <div
      onClick={onClick}
      className={`${cardClass} p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4 min-w-0 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {imgSrc ? (
        <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center shrink-0">
          <img
            src={imgSrc}
            alt={imgAlt || label}
            className="w-full h-full object-contain club-blend-image select-none"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : (
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center shrink-0 ${badgeBg}`}
          style={iconColor ? { color: iconColor } : undefined}
        >
          {Icon ? <Icon className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_0_8px_currentColor]" strokeWidth={2.2} /> : children}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-[13px] font-medium text-[#C8D8F5] truncate">{label}</p>
        <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
          <span className="font-display font-bold text-xl sm:text-2xl text-white tabular-nums tracking-tight">
            {value}
          </span>
          {subValue && (
            <span className="text-xs sm:text-sm font-semibold text-[#E2EEFF] tabular-nums">
              {subValue}
            </span>
          )}
        </div>
        {trend && (
          <p className="flex items-center gap-1 text-xs font-semibold text-emerald-400 mt-1 tabular-nums">
            <ArrowUp className="w-3.5 h-3.5 shrink-0" />
            <span>{trend}</span>
          </p>
        )}
      </div>
    </div>
  );
}
