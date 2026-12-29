import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

function CustomTooltip({ active, payload, label, prefix = '', suffix = '' }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="px-3 py-1.5 rounded-lg bg-[#04113A]/95 border border-[#00D9F5]/65 shadow-[0_0_16px_rgba(0,217,245,0.35)]">
      <p className="text-[11px] text-[#B8C9E8]">{label}</p>
      <p className="text-sm font-bold text-white tabular-nums">
        {prefix}
        {payload[0].value}
        {suffix}
      </p>
    </div>
  );
}

export default function GlowAreaChart({
  data,
  dataKey,
  xKey = 'date',
  prefix = '$',
  suffix = '',
  height = 220,
  gradientId = 'clubAreaGrad',
  lineId = 'clubLineGrad',
}) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 14, right: 14, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.55} />
              <stop offset="55%" stopColor="#1D4ED8" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#D51CFF" stopOpacity={0.52} />
            </linearGradient>
            <linearGradient id={lineId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00F0FF" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E879F9" />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(184, 201, 232, 0.14)"
          />
          <XAxis
            dataKey={xKey}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#B8C9E8', fontSize: 11 }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#B8C9E8', fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip prefix={prefix} suffix={suffix} />} />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={`url(#${lineId})`}
            strokeWidth={3}
            fill={`url(#${gradientId})`}
            dot={{
              r: 4,
              fill: '#00F0FF',
              stroke: '#04113A',
              strokeWidth: 2,
            }}
            activeDot={{
              r: 6,
              fill: '#D51CFF',
              stroke: '#FFFFFF',
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
