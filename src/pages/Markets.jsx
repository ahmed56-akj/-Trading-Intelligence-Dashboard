import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CoinTable from '../components/CoinTable'
import ErrorState from '../components/ErrorState'
import LoadingSkeleton from '../components/LoadingSkeleton'
import { useMarkets } from '../hooks/useMarkets'
import { Search } from 'lucide-react'

export default function Markets() {
  const { markets, loading, error, retry } = useMarkets()
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('Rank')
  const [filter, setFilter] = useState('All')
  const query = params.get('q') || ''

  const displayed = useMemo(() => {
    let items = markets.filter((coin) =>
      `${coin.name} ${coin.symbol}`.toLowerCase().includes(query.toLowerCase().trim()),
    )
    if (filter === 'Top Gainers') items = [...items].sort((a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0)).slice(0, 20)
    if (filter === 'Top Losers') items = [...items].sort((a, b) => (a.price_change_percentage_24h || 0) - (b.price_change_percentage_24h || 0)).slice(0, 20)
    const sortMap = {
      Rank: (a, b) => (a.market_cap_rank || 999) - (b.market_cap_rank || 999),
      Price: (a, b) => (b.current_price || 0) - (a.current_price || 0),
      'Market Cap': (a, b) => (b.market_cap || 0) - (a.market_cap || 0),
      '24h Change': (a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0),
      Volume: (a, b) => (b.total_volume || 0) - (a.total_volume || 0),
    }
    return [...items].sort(sortMap[sort]).slice(0, 40)
  }, [markets, query, filter, sort])

  return (
    <div className="page">
      <div className="page-heading"><div><span className="section-kicker">MARKET DIRECTORY</span><h1>Cryptocurrency markets</h1></div><span className="live-badge"><i /> Live data</span></div>
      <div className="market-tools">
        <label className="market-search"><Search size={16} /><input value={query} onChange={(event) => setParams(event.target.value ? { q: event.target.value } : {})} placeholder="Search name or symbol" /></label>
        <div className="filter-row">{['All', 'Top Gainers', 'Top Losers', 'Highest Market Cap', 'Highest Volume'].map((item) => <button type="button" className={filter === item ? 'active' : ''} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div>
        <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort markets"><option>Rank</option><option>Price</option><option>Market Cap</option><option>24h Change</option><option>Volume</option></select>
      </div>
      {error ? <ErrorState message={error} retry={retry} /> : loading ? <LoadingSkeleton rows={10} /> : <CoinTable coins={displayed} />}
    </div>
  )
}
