import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Moon, Sun, Search, Menu, X, Activity } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { theme, setTheme } = useApp()
  const links = [
    ['Dashboard', '/'], ['Markets', '/markets'], ['Compare', '/compare'],
    ['Trading Bot', '/bot'], ['Watchlist', '/watchlist'],
  ]

  function submit(event) {
    event.preventDefault()
    if (query.trim()) navigate(`/markets?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <header className="topbar">
      <div className="nav-inner">
        <Link className="brand" to="/" aria-label="CryptoPulse home">
          <span className="brand-mark"><Activity size={18} /></span>
          <span>CryptoPulse</span>
        </Link>
        <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} end={to === '/'}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <form className="nav-search" onSubmit={submit}>
            <Search size={15} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search market" />
          </form>
          <button className="icon-button" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="icon-button menu-button" type="button" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  )
}
