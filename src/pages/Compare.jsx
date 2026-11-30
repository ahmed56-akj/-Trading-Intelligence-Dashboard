import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getCoin, getChart } from '../services/cryptoApi'
import { useMarkets } from '../hooks/useMarkets'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorState from '../components/ErrorState'
import PriceChart from '../components/PriceChart'
import { formatCompact, formatNumber, formatPercent, formatPrice } from '../utils/format'
import { analyzeWithGemini, isGeminiConfigured } from '../services/geminiApi'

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
  const [attempt, setAttempt] = useState(0)
  const [period, setPeriod] = useState(30)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiResult, setAiResult] = useState(null)

  useEffect(() => {
    setParams({ a: coinA, b: coinB })
  }, [coinA, coinB, setParams])

  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    Promise.all([getCoin(coinA), getCoin(coinB), getChart(coinA, period), getChart(coinB, period)])
      .then(([a, b, ca, cb]) => {
        if (!active) return
        setDataA(a); setDataB(b); setChartA(ca.prices || []); setChartB(cb.prices || [])
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [coinA, coinB, period, attempt])

  async function runComparisonAnalysis() {
    setAiLoading(true)
    setAiError('')
    setAiResult(null)
    try {
      const marketPayload = [dataA, dataB].filter(Boolean).map((coin) => ({
        name: coin.name,
        symbol: coin.symbol?.toUpperCase(),
        current_price_usd: coin.market_data?.current_price?.usd,
        change_24h_percent: coin.market_data?.price_change_percentage_24h,
        change_7d_percent: coin.market_data?.price_change_percentage_7d,
        change_30d_percent: coin.market_data?.price_change_percentage_30d,
        market_cap_usd: coin.market_data?.market_cap?.usd,
        volume_24h_usd: coin.market_data?.total_volume?.usd,
        ath_usd: coin.market_data?.ath?.usd,
        atl_usd: coin.market_data?.atl?.usd,
      }))
      const prompt = `Analyze this supplied cryptocurrency comparison data only. Do not invent values or use external live prices. Return JSON with exactly these fields: sentiment (bullish, bearish, or neutral), confidence (0-100), summary, strengths (array), risks (array), key_levels (array), short_term_outlook, comparison_reason. Data: ${JSON.stringify(marketPayload)}`
      setAiResult(await analyzeWithGemini(prompt))
    } catch (err) {
      setAiError(err.message)
    } finally {
      setAiLoading(false)
    }
  }

  const comparison = useMemo(() => {
    const normalize = (prices) => prices.length ? prices.map(([time, price]) => ({ time, value: (price / prices[0][1]) * 100 })) : []
    const a = normalize(chartA)
    const b = normalize(chartB)
    const nearest = (items, target) => items.reduce((closest, item) =>
      Math.abs(item.time - target) < Math.abs(closest.time - target) ? item : closest
    , items[0])
    if (!a.length || !b.length) return []
    return b.map((item) => {
      const match = nearest(a, item.time)
      return { time: item.time, [coinA]: match.value, [coinB]: item.value }
    })
  }, [chartA, chartB, coinA, coinB])

  if (error) return <div className="page"><ErrorState message={error} retry={() => setAttempt((value) => value + 1)} /></div>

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
    ['Circulating Supply', marketA.circulating_supply == null ? 'Data unavailable' : `${formatNumber(marketA.circulating_supply)} ${dataA?.symbol?.toUpperCase()}`, marketB.circulating_supply == null ? 'Data unavailable' : `${formatNumber(marketB.circulating_supply)} ${dataB?.symbol?.toUpperCase()}`],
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
          <section className="comparison-bars">
            {[
              ['Market Cap', marketA.market_cap?.usd, marketB.market_cap?.usd, formatCompact],
              ['24h Volume', marketA.total_volume?.usd, marketB.total_volume?.usd, formatCompact],
            ].map(([label, a, b, formatter]) => {
              const max = Math.max(Number(a) || 0, Number(b) || 0)
              return (
                <div className="comparison-bar-row" key={label}>
                  <div><span>{dataA?.name}</span><strong>{formatter(a)}</strong><i><b style={{ width: max ? `${((Number(a) || 0) / max) * 100}%` : '0%' }} /></i></div>
                  <h3>{label}</h3>
                  <div><span>{dataB?.name}</span><strong>{formatter(b)}</strong><i><b style={{ width: max ? `${((Number(b) || 0) / max) * 100}%` : '0%' }} /></i></div>
                </div>
              )
            })}
          </section>
          <section className="comparison-table">{rows.map(([label, a, b]) => <div className="comparison-row" key={label}><strong>{a}</strong><span>{label}</span><strong>{b}</strong></div>)}</section>
          {comparison.length > 0 && (
            <section className="chart-panel normalized-chart">
              <div className="panel-heading">
                <div><span>Relative performance</span><strong>Indexed to 100</strong></div>
                <div className="timeframes">
                  {[7, 30, 90].map((days) => <button type="button" className={period === days ? 'active' : ''} onClick={() => setPeriod(days)} key={days}>{days === 7 ? '7D' : days === 30 ? '30D' : '90D'}</button>)}
                </div>
              </div>
              <div className="normalized-legend"><span>{dataA?.name}</span><span>{dataB?.name}</span></div>
              <PriceChart
                data={comparison}
                series={[
                  { key: coinA, name: dataA?.name || coinA, color: '#31b7ff' },
                  { key: coinB, name: dataB?.name || coinB, color: '#b78cff' },
                ]}
                indexed
              />
              {(() => {
                const last = comparison.at(-1)
                if (!last) return null
                const first = comparison[0]
                const returnA = (last[coinA] / first[coinA] - 1) * 100
                const returnB = (last[coinB] / first[coinB] - 1) * 100
                const difference = Math.abs(returnA - returnB)
                const leader = returnA >= returnB ? dataA?.name : dataB?.name
                return <p className="comparison-result">{leader} outperformed {leader === dataA?.name ? dataB?.name : dataA?.name} by {difference.toFixed(2)}% over the selected {period}-day period. This is informational and not financial advice.</p>
              })()}
            </section>
          )}
          <section className="ai-analysis-panel">
            <div className="ai-panel-heading">
              <div><span className="section-kicker">GEMINI MARKET ANALYSIS</span><h2>AI comparison brief</h2></div>
              <button className="btn primary" type="button" onClick={runComparisonAnalysis} disabled={aiLoading || !dataA || !dataB || !isGeminiConfigured()}>
                {aiLoading ? 'Analyzing...' : 'Run AI analysis'}
              </button>
            </div>
            {!isGeminiConfigured() && <p className="ai-notice">Gemini is not configured. Set VITE_GEMINI_API_KEY and redeploy.</p>}
            {aiError && <ErrorState message={aiError} retry={runComparisonAnalysis} />}
            {aiResult && (
              <div className="ai-result">
                <div className="ai-result-top">
                  <span className={`sentiment ${String(aiResult.sentiment || '').toLowerCase()}`}>{aiResult.sentiment || 'Neutral'}</span>
                  {aiResult.confidence != null && <div className="confidence"><span>Confidence</span><strong>{Number(aiResult.confidence)}%</strong></div>}
                </div>
                <p className="ai-summary">{aiResult.summary || 'No summary returned.'}</p>
                <div className="ai-result-grid">
                  <article><h3>Strengths</h3><ul>{Array.isArray(aiResult.strengths) ? aiResult.strengths.map((item, index) => <li key={index}>{item}</li>) : <li>Not available</li>}</ul></article>
                  <article><h3>Risk considerations</h3><ul>{Array.isArray(aiResult.risks) ? aiResult.risks.map((item, index) => <li key={index}>{item}</li>) : <li>Not available</li>}</ul></article>
                  <article><h3>Key levels</h3><ul>{Array.isArray(aiResult.key_levels) ? aiResult.key_levels.map((item, index) => <li key={index}>{item}</li>) : <li>Not available</li>}</ul></article>
                  <article><h3>Short-term outlook</h3><p>{aiResult.short_term_outlook || 'Not available'}</p></article>
                </div>
                {aiResult.comparison_reason && <p className="ai-disclaimer"><strong>Comparison:</strong> {aiResult.comparison_reason}</p>}
                <p className="ai-disclaimer">Based on supplied market data only. This is informational analysis, not guaranteed financial advice.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
