export default function RangeTabs({ options = ['7D', '30D', '90D', 'All'], value, onChange }) {
  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#030F36]/90 border border-[#00A0FF]/35">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-gradient-to-r from-[#00D9F5] to-[#087BFF] text-[#021036] shadow-[0_0_12px_rgba(0,217,245,0.45)]'
                : 'text-[#B8C9E8] hover:text-white'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
