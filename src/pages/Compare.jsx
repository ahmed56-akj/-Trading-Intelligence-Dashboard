import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getCoin, getChart } from '../services/cryptoApi'
import { useMarkets } from '../hooks/useMarkets'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorState from '../components/ErrorState'
import PriceChart from '../components/PriceChart'
import { formatCompact, formatPercent, formatPrice } from '../utils/format'

export default function Compare() {
  const { markets, loading: listLoading } = useMarkets()
  const [params, setParams] = useSearchParams()
  const [coinA, setCoinA] = useState(params.get('a') || 'bitcoin')
  const [coinB, setCoinB] = useState(params.get('b') || 'ethereum')
  const [dataA, setDataA] = useState(null)
  const [dataB, setDataB] = useState(null)
  const [chartA, setChartA] = useState([])
  const [chartB, setChartB] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setParams({ a: coinA, b: coinB })
  }, [coinA, coinB])

  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    Promise.all([getCoin(coinA), getCoin(coinB), getChart(coinA, 30), getChart(coinB, 30)])
      .then(([a, b, ca, cb]) => {
        if (!active) return
        setDataA(a); setDataB(b); setChartA(ca.prices || []); setChartB(cb.prices || [])
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [coinA, coinB])

  const normalized = useMemo(() => {
    const normalize = (prices) => prices.length ? prices.map(([time, price]) => ({ time, value: (price / prices[0][1]) * 100 })) : []
    const a = normalize(chartA)
    const b = normalize(chartB)
    const map = new Map(a.map((item) => [item.time, item.value]))
    return b.map((item) => ({ time: item.time, a: map.get(item.time), b: item.value })).filter((item) => item.a != null)
  }, [chartA, chartB])

  if (error) return <div className="page"><ErrorState message={error} retry={() => setCoinA((value) => `${value}`)} /></div>

  const marketA = dataA?.market_data || {}
  const marketB = dataB?.market_data || {}
  const rows = [
    ['Current Price', formatPrice(marketA.current_price?.usd), formatPrice(marketB.current_price?.usd)],
    ['Market Cap', formatCompact(marketA.market_cap?.usd), formatCompact(marketB.market_cap?.usd)],
    ['24h Change', formatPercent(marketA.price_change_percentage_24h), formatPercent(marketB.price_change_percentage_24h)],
    ['7D Change', formatPercent(marketA.price_change_percentage_7d), formatPercent(marketB.price_change_percentage_7d)],
    ['30D Change', formatPercent(marketA.price_change_percentage_30d), formatPercent(marketB.price_change_percentage_30d)],
    ['24h Volume', formatCompact(marketA.total_volume?.usd), formatCompact(marketB.total_volume?.usd)],
    ['Market Rank', marketA.market_cap_rank ?? 'Data unavailable', marketB.market_cap_rank ?? 'Data unavailable'],
    ['Circulating Supply', formatCompact(marketA.circulating_supply), formatCompact(marketB.circulating_supply)],
    ['All-Time High', formatPrice(marketA.ath?.usd), formatPrice(marketB.ath?.usd)],
    ['All-Time Low', formatPrice(marketA.atl?.usd), formatPrice(marketB.atl?.usd)],
  ]

  return (
    <div className="page">
      <div className="page-heading"><div><span className="section-kicker">SIDE-BY-SIDE ANALYSIS</span><h1>Compare assets</h1></div></div>
      <div className="compare-selectors">
        <label><span>Asset A</span><select value={coinA} onChange={(event) => setCoinA(event.target.value)} disabled={listLoading}>{markets.map((coin) => <option value={coin.id} key={coin.id}>{coin.name}</option>)}</select></label>
        <span className="versus">VS</span>
        <label><span>Asset B</span><select value={coinB} onChange={(event) => setCoinB(event.target.value)} disabled={listLoading}>{markets.map((coin) => <option value={coin.id} key={coin.id}>{coin.name}</option>)}</select></label>
      </div>
      {loading ? <LoadingSkeleton chart rows={6} /> : (
        <>
          <div className="comparison-cards">
            {[{ coin: dataA, market: marketA }, { coin: dataB, market: marketB }].map(({ coin, market }, index) => (
              <article className="comparison-card" key={coin?.id || index}><div className="comparison-name">{coin?.image?.small && <img src={coin.image.small} alt="" />}<span><strong>{coin?.name}</strong><small>{coin?.symbol?.toUpperCase()}</small></span></div><strong className="comparison-price">{formatPrice(market.current_price?.usd)}</strong><span className={Number(market.price_change_percentage_24h) >= 0 ? 'positive' : 'negative'}>{formatPercent(market.price_change_percentage_24h)} 24h</span></article>
            ))}
          </div>
          <section className="comparison-table">{rows.map(([label, a, b]) => <div className="comparison-row" key={label}><strong>{a}</strong><span>{label}</span><strong>{b}</strong></div>)}</section>
          {normalized.length > 0 && (
            <section className="chart-panel normalized-chart"><div className="panel-heading"><div><span>Relative performance</span><strong>Indexed to 100</strong></div></div>
              <div className="normalized-legend"><span>{dataA?.name}</span><span>{dataB?.name}</span></div>
              <PriceChart data={normalized.map((item) => [item.time, item.a])} />
              <p className="chart-note">{dataA?.name} and {dataB?.name} are shown separately by the same 30-day index calculation.</p>
            </section>
          )}
        </>
      )}
    </div>
  )
}
