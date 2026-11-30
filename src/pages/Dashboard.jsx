import { useEffect, useState } from 'react'
import { ArrowRight, Bot, TrendingUp, TrendingDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import CoinTable from '../components/CoinTable'
import ErrorState from '../components/ErrorState'
import LoadingSkeleton from '../components/LoadingSkeleton'
import PriceChart from '../components/PriceChart'
import { useMarkets } from '../hooks/useMarkets'
import { getChart, getGlobal } from '../services/cryptoApi'
import { formatCompact, formatPercent } from '../utils/format'

export default function Dashboard() {
  const { markets, loading, error, retry } = useMarkets()
  const [global, setGlobal] = useState(null)
  const [globalError, setGlobalError] = useState('')
  const [btcChart, setBtcChart] = useState([])
  const [chartLoading, setChartLoading] = useState(true)

  useEffect(() => {
    getGlobal().then((data) => setGlobal(data.data)).catch((err) => setGlobalError(err.message))
  }, [])
  useEffect(() => {
    getChart('bitcoin', 7).then((data) => setBtcChart(data.prices || [])).catch(() => setBtcChart([])).finally(() => setChartLoading(false))
  }, [])

  const gainers = [...markets].sort((a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0)).slice(0, 5)
  const losers = [...markets].sort((a, b) => (a.price_change_percentage_24h || 0) - (b.price_change_percentage_24h || 0)).slice(0, 5)
  const marketData = global ? [
    ['Total Market Cap', formatCompact(global.total_market_cap?.usd), formatPercent(global.market_cap_change_percentage_24h_usd)],
    ['24h Volume', formatCompact(global.total_volume?.usd), null],
    ['BTC Dominance', global.market_cap_percentage?.btc == null ? 'Data unavailable' : `${global.market_cap_percentage.btc.toFixed(1)}%`, null],
    ['Tracked Assets', global.active_cryptocurrencies?.toLocaleString() || 'Data unavailable', null],
  ] : null

  return (
    <div className="page">
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><span /> Trading intelligence</div>
          <h1>Understand the Market. <em>Analyze the Coin.</em> Trade Smarter.</h1>
          <p>CryptoPulse gives you a real-time view of major cryptocurrencies, market performance, coin intelligence and BTC comparisons in one professional dashboard.</p>
          <div className="hero-actions">
            <Link className="btn primary" to="/markets">Explore Market <ArrowRight size={17} /></Link>
            <Link className="btn secondary" to="/bot"><Bot size={17} /> Open Trading Bot</Link>
          </div>
        </div>
        <div className="hero-chart-card">
          <div className="chart-card-header"><div><small>BITCOIN / USD</small><strong>{markets.find((coin) => coin.id === 'bitcoin') ? formatCompact(markets.find((coin) => coin.id === 'bitcoin').current_price) : 'Data unavailable'}</strong></div><span className="status"><i /> LIVE</span></div>
          <PriceChart data={btcChart} loading={chartLoading} />
          <div className="hero-mini-stats">
            <div><small>24h Change</small><strong className={markets.find((coin) => coin.id === 'bitcoin')?.price_change_percentage_24h >= 0 ? 'positive' : 'negative'}>{formatPercent(markets.find((coin) => coin.id === 'bitcoin')?.price_change_percentage_24h)}</strong></div>
            <div><small>Market</small><strong>Spot</strong></div>
            <div><small>Rank</small><strong>#1</strong></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading"><div><span className="section-kicker">MARKET OVERVIEW</span><h2>Global market</h2></div></div>
        {globalError ? <ErrorState message={globalError} retry={() => window.location.reload()} /> : marketData ? (
          <div className="stats-grid">
            {marketData.map(([label, value, change]) => (
              <div className="stat-card" key={label}><small>{label}</small><strong>{value}</strong>{change && <span className={Number(change) >= 0 ? 'positive' : 'negative'}>{change} 24h</span>}<div className="stat-line" /></div>
            ))}
          </div>
        ) : <LoadingSkeleton rows={1} />}
      </section>

      <section className="section">
        <div className="section-heading"><div><span className="section-kicker">MARKET PULSE</span><h2>Top 40 cryptocurrencies</h2></div><Link className="text-link" to="/markets">View all <ArrowRight size={14} /></Link></div>
        {error ? <ErrorState message={error} retry={retry} /> : loading ? <LoadingSkeleton rows={8} /> : <CoinTable coins={markets} />}
      </section>

      <section className="split-section">
        <div className="panel"><div className="panel-title"><span><TrendingUp size={16} /> Top gainers</span><small>24H</small></div>{loading ? <LoadingSkeleton rows={5} /> : <CoinTable coins={gainers} compact />}</div>
        <div className="panel"><div className="panel-title"><span><TrendingDown size={16} /> Top losers</span><small>24H</small></div>{loading ? <LoadingSkeleton rows={5} /> : <CoinTable coins={losers} compact />}</div>
      </section>

      <section className="bot-preview">
        <div><span className="section-kicker">ANALYSIS ASSISTANT</span><h2>Turn market data into context.</h2><p>Ask about price, performance, market cap, gainers and BTC comparisons. All responses use live loaded market data.</p></div>
        <Link className="btn primary" to="/bot">Open Trading Bot <ArrowRight size={17} /></Link>
      </section>

      <section className="education">
        <span className="section-kicker">MARKET BASICS</span>
        <h2>Know the language of the market</h2>
        <div className="education-grid">
          {[
            ['Market capitalization', 'The total market value of a circulating digital asset.'],
            ['Trading volume', 'The amount traded over a selected period, indicating liquidity and activity.'],
            ['BTC dominance', 'Bitcoin’s share of the total cryptocurrency market capitalization.'],
            ['Volatility', 'The degree of price movement over time, measured by the size of gains and losses.'],
            ['All-time high / low', 'The highest or lowest price reached in an asset’s historical record.'],
            ['Paper trading', 'Simulated buying and selling with no real money or real-world execution.'],
          ].map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>
    </div>
  )
}
