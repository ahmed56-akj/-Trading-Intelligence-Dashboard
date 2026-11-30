export function formatPrice(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Data unavailable'
  const number = Number(value)
  if (number !== 0 && Math.abs(number) < 0.01) {
    return `$${number.toPrecision(4)}`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: number < 1 ? 6 : 2,
  }).format(number)
}

export function formatCompact(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Data unavailable'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(Number(value))
}

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Data unavailable'
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(value))
}

export function formatPercent(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Data unavailable'
  const number = Number(value)
  return `${number >= 0 ? '+' : ''}${number.toFixed(2)}%`
}
