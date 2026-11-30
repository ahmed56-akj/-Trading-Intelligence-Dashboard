import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ExternalLink, Star, GitCompareArrows, Bot } from 'lucide-react'
import PriceChart from '../components/PriceChart'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorState from '../components/ErrorState'
import { getChart, getCoin } from '../services/cryptoApi'
import { getProjectInfo } from '../data/projectData'
import { useApp } from '../context/AppContext'
import { formatCompact, formatNumber, formatPercent, formatPrice } from '../utils/format'

export default function CoinDetail() {
  const { coinId } = useParams()
  const navigate = useNavigate()
  const { watchlist, toggleWatchlist } = useApp()
  const [coin, setCoin] = useState(null)
  const [chart, setChart] = useState([])
  const [loading, setLoading] = useState(true)
  const [chartLoading, setChartLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [period, setPeriod] = useState('1D')

  useEffect(() => {
    setLoading(true); setError('')
    getCoin(coinId).then(setCoin).catch((err) => setError(err.message)).finally(() => setLoading(false))
  }, [coinId, attempt])

  useEffect(() => {
    setChartLoading(true)
    const apiDays = period === '1W' ? 7 : 1
    getChart(coinId, apiDays).then((data) => {
      const prices = data.prices || []
      const limits = { '1H': 2, '4H': 5, '1D': 24, '1W': prices.length }
      setChart(prices.slice(-limits[period]))
    }).catch(() => setChart([])).finally(() => setChartLoading(false))
  }, [coinId, period])

  if (loading) return <div className="page"><LoadingSkeleton chart rows={6} /></div>
  if (error) return <div className="page"><ErrorState message={error} retry={() => setAttempt((x) => x + 1)} /></div>
  if (!coin) return <div className="page"><div className="empty-state">Coin not found.</div></div>

  const market = coin.market_data || {}
  const info = getProjectInfo(coin.id)
  const data = [
    ['Market Cap', formatCompact(market.market_cap?.usd)],
    ['24h Volume', formatCompact(market.total_volume?.usd)],
    ['24h High', formatPrice(market.high_24h?.usd)],
    ['24h Low', formatPrice(market.low_24h?.usd)],
    ['Circulating Supply', market.circulating_supply == null ? 'Data unavailable' : `${formatNumber(market.circulating_supply)} ${coin.symbol?.toUpperCase()}`],
    ['Total Supply', market.total_supply == null ? 'Data unavailable' : `${formatNumber(market.total_supply)} ${coin.symbol?.toUpperCase()}`],
    ['Max Supply', market.max_supply == null ? 'Data unavailable' : `${formatNumber(market.max_supply)} ${coin.symbol?.toUpperCase()}`],
    ['All-Time High', formatPrice(market.ath?.usd)],
    ['All-Time Low', formatPrice(market.atl?.usd)],
  ]
  const movement = market.price_change_percentage_24h
  const prices = chart.map(([, price]) => Number(price)).filter(Number.isFinite)
  const sma = (periodLength) => {
    if (prices.length < periodLength) return null
    return prices.slice(-periodLength).reduce((sum, value) => sum + value, 0) / periodLength
  }
  const sma14 = sma(14)
  const sma30 = sma(30)
  const rsi = (() => {
    if (prices.length < 15) return null
    const recent = prices.slice(-15)
    let gains = 0
    let losses = 0
    for (let index = 1; index < recent.length; index += 1) {
      const change = recent[index] - recent[index - 1]
      if (change >= 0) gains += change
      else losses += Math.abs(change)
    }
    if (losses === 0) return 100
    const rs = gains / losses
    return 100 - (100 / (1 + rs))
  })()
  const currentPrice = market.current_price?.usd
  const firstPrice = prices[0]
  const momentum = firstPrice ? ((currentPrice - firstPrice) / firstPrice) * 100 : null
  const trend = sma14 != null && currentPrice != null
    ? currentPrice >= sma14 ? 'Bullish / above SMA14' : 'Bearish / below SMA14'
    : 'Trend unavailable'
  const support = prices.length ? Math.min(...prices) : null
  const resistance = prices.length ? Math.max(...prices) : null

  return (
    <div className="page coin-detail">
      <div className="coin-header">
        <div className="coin-title"><img src={coin.image?.large} alt="" /><div><small>#{coin.market_cap_rank ?? '—'} · {coin.symbol?.toUpperCase()}</small><h1>{coin.name}</h1></div></div>
        <div className="coin-actions">
          <button className={watchlist.includes(coin.id) ? 'btn secondary active-watch' : 'btn secondary'} type="button" onClick={() => toggleWatchlist(coin.id)}><Star size={16} fill={watchlist.includes(coin.id) ? 'currentColor' : 'none'} /> {watchlist.includes(coin.id) ? 'In Watchlist' : 'Add to Watchlist'}</button>
          <button className="btn secondary" type="button" onClick={() => navigate(`/compare?a=${coin.id}&b=bitcoin`)}><GitCompareArrows size={16} /> Compare with BTC</button>
          <Link className="btn primary" to="/bot"><Bot size={16} /> Open Trading Bot</Link>
        </div>
      </div>
      <div className="coin-price-line"><strong>{formatPrice(market.current_price?.usd)}</strong><span className={Number(movement) >= 0 ? 'positive' : 'negative'}>{formatPercent(movement)} 24h</span></div>

      <div className="detail-grid">
        <section className="chart-panel">
          <div className="panel-heading"><div><span>Historical performance</span><strong>{formatPrice(market.current_price?.usd)}</strong></div><div className="timeframes">{['1H','4H','1D','1W'].map((label) => <button type="button" className={period === label ? 'active' : ''} onClick={() => setPeriod(label)} key={label}>{label}</button>)}</div></div>
          <PriceChart data={chart} loading={chartLoading} />
        </section>
        <aside className="market-data-panel"><h3>Market data</h3>{data.map(([label, value]) => <div className="data-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</aside>
      </div>

      <section className="technical-section">
        <div className="technical-heading"><div><span className="section-kicker">TECHNICAL SNAPSHOT</span><h2>Calculated indicators</h2></div><small>Calculated from available chart data</small></div>
        <div className="technical-grid">
          {[
            ['Trend', trend],
            ['RSI (14)', rsi == null ? 'Data unavailable' : rsi.toFixed(2)],
            ['SMA (14)', formatPrice(sma14)],
            ['SMA (30)', formatPrice(sma30)],
            ['Momentum', momentum == null ? 'Data unavailable' : formatPercent(momentum)],
            ['Support', formatPrice(support)],
            ['Resistance', formatPrice(resistance)],
          ].map(([label, value]) => <article key={label}><small>{label}</small><strong>{value}</strong></article>)}
        </div>
      </section>

      <section className="project-section">
        <div><span className="section-kicker">ABOUT PROJECT</span><h2>{coin.name}</h2><p>{info.description}</p></div>
        <div className="project-facts">{[
          ['Founder / Leadership', info.founder],
          ['Project type', info.projectType],
          ['Blockchain', info.blockchain],
          ['Category', info.category],
        ].map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
      </section>
      {info.officialWebsite && <a className="official-link" href={info.officialWebsite} target="_blank" rel="noreferrer">Official website <ExternalLink size={15} /></a>}
    </div>
  )
}
