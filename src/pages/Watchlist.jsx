import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Star } from 'lucide-react'
import CoinTable from '../components/CoinTable'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorState from '../components/ErrorState'
import { useMarkets } from '../hooks/useMarkets'
import { useApp } from '../context/AppContext'

export default function Watchlist() {
  const { markets, loading, error, retry } = useMarkets()
  const { watchlist, toggleWatchlist } = useApp()
  const [search, setSearch] = useState('')
  const coins = markets.filter((coin) => watchlist.includes(coin.id))
  const suggestions = useMemo(() => {
    const available = markets.filter((coin) => !watchlist.includes(coin.id))
    if (!search.trim()) return available.slice(0, 8)
    const query = search.trim().toLowerCase()
    return available.filter((coin) =>
      coin.name.toLowerCase().includes(query) || coin.symbol.toLowerCase().includes(query),
    ).slice(0, 8)
  }, [markets, watchlist, search])
  const compareIds = coins.slice(0, 2).map((coin) => coin.id)

  return (
    <div className="page">
      <div className="page-heading"><div><span className="section-kicker">PERSONAL TRACKER</span><h1>Your Watchlist</h1></div><span className="live-badge">{coins.length} assets</span></div>
      <div className="watchlist-toolbar">
        <label className="market-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search and add a coin" /></label>
        {compareIds.length === 2 && <Link className="btn secondary" to={`/compare?a=${compareIds[0]}&b=${compareIds[1]}`}>Compare saved coins</Link>}
        {coins.length > 0 && <Link className="btn primary" to="/bot">Run AI analysis</Link>}
      </div>
      {suggestions.length > 0 && (
        <section className="watchlist-suggestions">
          <div><span className="section-kicker">ADD TO WHITELIST</span><h2>{search ? 'Search results' : 'Popular coins'}</h2></div>
          <div className="suggestion-list">
            {suggestions.map((coin) => (
              <article key={coin.id}>
                <img src={coin.image} alt="" />
                <div><strong>{coin.name}</strong><small>{coin.symbol?.toUpperCase()} · {coin.market_cap_rank ? `Rank #${coin.market_cap_rank}` : 'Market asset'}</small></div>
                <button type="button" onClick={() => toggleWatchlist(coin.id)} aria-label={`Add ${coin.name}`}><Plus size={15} /> Add</button>
              </article>
            ))}
          </div>
        </section>
      )}
      {error ? <ErrorState message={error} retry={retry} /> : loading ? <LoadingSkeleton rows={6} /> : coins.length ? <CoinTable coins={coins} /> : (
        <div className="empty-watchlist"><Star size={28} /><h2>No coins saved yet</h2><p>Open the markets page and add assets to your watchlist.</p><Link className="btn primary" to="/markets">Explore Markets</Link></div>
      )}
    </div>
  )
}
