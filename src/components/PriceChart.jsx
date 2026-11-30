import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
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

export default function PriceChart({ data = [], loading = false, color = '#31b7ff', series = null, indexed = false }) {
  if (loading) return <LoadingSkeleton chart rows={0} />
  if (!data.length) return <div className="empty-state">Chart data unavailable</div>
  const chartData = data.map(([time, price]) => ({ time, price }))
  if (series) {
    const comparisonData = data.map((item) => ({ time: item.time, ...item }))
    return (
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={comparisonData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="time" tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} stroke="var(--muted)" tickLine={false} axisLine={false} minTickGap={35} />
            <YAxis domain={['auto', 'auto']} tickFormatter={(value) => indexed ? value.toFixed(0) : `$${value < 1 ? value.toFixed(2) : value.toLocaleString()}`} stroke="var(--muted)" tickLine={false} axisLine={false} width={68} />
            <Tooltip content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              return <div className="chart-tooltip"><span>{new Date(label).toLocaleString()}</span>{payload.map((entry) => <strong key={entry.dataKey} style={{ color: entry.color }}>{entry.name}: {indexed ? entry.value.toFixed(2) : formatPrice(entry.value)}</strong>)}</div>
            }} />
            {series.map((item) => <Line key={item.key} type="monotone" dataKey={item.key} name={item.name} stroke={item.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />)}
          </LineChart>
        </ResponsiveContainer>
      </div>
    )
  }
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
