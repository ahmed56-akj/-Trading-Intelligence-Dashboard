import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'
import { useApp } from '../context/AppContext'
import { formatCompact, formatPercent, formatPrice } from '../utils/format'

export default function CoinTable({ coins = [], compact = false }) {
  const { watchlist, toggleWatchlist } = useApp()
  if (!coins.length) return <div className="empty-state">No cryptocurrencies match this view.</div>

  return (
    <>
      <div className="market-table desktop-table">
        <div className="table-head">
          <span>#</span><span>Asset</span><span>Price</span><span>24h</span>
          {!compact && <><span>Market Cap</span><span>Volume</span><span>7D Trend</span></>}
          <span />
        </div>
        {coins.map((coin) => {
          const change = coin.price_change_percentage_24h
          const spark = coin.sparkline_in_7d?.price?.filter((_, i) => i % 12 === 0).map((value, i) => ({ i, value })) || []
          const positive = Number(change) >= 0
          return (
            <div className="table-row" key={coin.id}>
              <span className="rank">{coin.market_cap_rank ?? '—'}</span>
              <Link className="asset-cell" to={`/coin/${coin.id}`}>
                <img src={coin.image} alt="" />
                <span><strong>{coin.name}</strong><small>{coin.symbol?.toUpperCase()}</small></span>
              </Link>
              <strong>{formatPrice(coin.current_price)}</strong>
              <span className={positive ? 'positive' : 'negative'}>{formatPercent(change)}</span>
              {!compact && <><span>{formatCompact(coin.market_cap)}</span><span>{formatCompact(coin.total_volume)}</span>
                <div className="sparkline">
                  {spark.length ? <ResponsiveContainer width="100%" height={38}><LineChart data={spark}><Line type="monotone" dataKey="value" stroke={positive ? '#39d98a' : '#ff6577'} dot={false} strokeWidth={2} /></LineChart></ResponsiveContainer> : '—'}
                </div></>}
              <div className="row-actions">
                <button type="button" className={watchlist.includes(coin.id) ? 'watch active' : 'watch'} onClick={() => toggleWatchlist(coin.id)} aria-label="Toggle watchlist">
                  <Star size={15} fill={watchlist.includes(coin.id) ? 'currentColor' : 'none'} />
                </button>
                <Link className="text-link" to={`/coin/${coin.id}`}>View</Link>
              </div>
            </div>
          )
        })}
      </div>
      <div className="mobile-market">
        {coins.map((coin) => (
          <Link className="mobile-market-card" to={`/coin/${coin.id}`} key={coin.id}>
            <div className="mobile-card-head"><img src={coin.image} alt="" /><span><strong>{coin.name}</strong><small>{coin.symbol?.toUpperCase()}</small></span><b>#{coin.market_cap_rank ?? '—'}</b></div>
            <div className="mobile-card-values"><span><small>Price</small><strong>{formatPrice(coin.current_price)}</strong></span><span><small>24h</small><strong className={Number(coin.price_change_percentage_24h) >= 0 ? 'positive' : 'negative'}>{formatPercent(coin.price_change_percentage_24h)}</strong></span><span><small>Market Cap</small><strong>{formatCompact(coin.market_cap)}</strong></span></div>
          </Link>
        ))}
      </div>
    </>
  )
}
