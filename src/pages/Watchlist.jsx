import CoinTable from '../components/CoinTable'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorState from '../components/ErrorState'
import { useMarkets } from '../hooks/useMarkets'
import { useApp } from '../context/AppContext'
import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Watchlist() {
  const { markets, loading, error, retry } = useMarkets()
  const { watchlist } = useApp()
  const coins = markets.filter((coin) => watchlist.includes(coin.id))

  return (
    <div className="page">
      <div className="page-heading"><div><span className="section-kicker">PERSONAL TRACKER</span><h1>Your Watchlist</h1></div><span className="live-badge">{coins.length} assets</span></div>
      {error ? <ErrorState message={error} retry={retry} /> : loading ? <LoadingSkeleton rows={6} /> : coins.length ? <CoinTable coins={coins} /> : (
        <div className="empty-watchlist"><Star size={28} /><h2>No coins saved yet</h2><p>Open the markets page and add assets to your watchlist.</p><Link className="btn primary" to="/markets">Explore Markets</Link></div>
      )}
    </div>
  )
}
