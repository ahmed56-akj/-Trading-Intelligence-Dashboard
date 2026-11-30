import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Disclaimer from './components/Disclaimer'
import { AppProvider } from './context/AppContext'
import Dashboard from './pages/Dashboard'
import Markets from './pages/Markets'
import CoinDetail from './pages/CoinDetail'
import Compare from './pages/Compare'
import TradingBot from './pages/TradingBot'
import Watchlist from './pages/Watchlist'

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="app-shell">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/markets" element={<Markets />} />
              <Route path="/coin/:coinId" element={<CoinDetail />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/bot" element={<TradingBot />} />
              <Route path="/watchlist" element={<Watchlist />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Disclaimer />
          <Footer />
        </div>
      </AppProvider>
    </BrowserRouter>
  )
}
