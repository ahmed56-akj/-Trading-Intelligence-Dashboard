import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import LoadingSkeleton from './LoadingSkeleton'
import { formatPrice } from '../utils/format'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const date = new Date(label)
  return (
    <div className="chart-tooltip">
      <span>{date.toLocaleString()}</span>
      <strong>{formatPrice(payload[0].value)}</strong>
    </div>
  )
}

export default function PriceChart({ data = [], loading = false, color = '#31b7ff' }) {
  if (loading) return <LoadingSkeleton chart rows={0} />
  if (!data.length) return <div className="empty-state">Chart data unavailable</div>
  const chartData = data.map(([time, price]) => ({ time, price }))
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`chart-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.25} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="time" tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} stroke="var(--muted)" tickLine={false} axisLine={false} minTickGap={35} />
          <YAxis domain={['auto', 'auto']} tickFormatter={(value) => `$${value < 1 ? value.toFixed(2) : value.toLocaleString()}`} stroke="var(--muted)" tickLine={false} axisLine={false} width={68} />
          <Tooltip content={<ChartTooltip />} />
          <Area type="monotone" dataKey="price" stroke={color} strokeWidth={2} fill={`url(#chart-${color.replace('#', '')})`} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
