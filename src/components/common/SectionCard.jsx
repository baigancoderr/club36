export default function SectionCard({
  title,
  subtitle,
  icon: Icon,
  iconClass = 'text-[#00D9F5]',
  action,
  variant = 'blue',
  className = '',
  children,
}) {
  return (
    <section
      className={`${
        variant === 'purple' ? 'club-card-purple' : 'club-card'
      } p-4 sm:p-5 min-w-0 flex flex-col ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 mb-4 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <span className={`shrink-0 flex items-center justify-center ${iconClass}`}>
                <Icon className="w-5 h-5" strokeWidth={2.2} />
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="font-display font-semibold text-[16px] sm:text-[17px] text-white leading-tight truncate">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-[#9BB4DC] mt-0.5 truncate">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
