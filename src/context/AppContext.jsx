import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('cp-theme') || 'dark')
  const [watchlist, setWatchlist] = useState(() =>
    JSON.parse(localStorage.getItem('cp-watchlist') || '[]'),
  )
  const [paperAccount, setPaperAccount] = useState(() =>
    JSON.parse(localStorage.getItem('cp-paper-account') || '{"cash":10000,"positions":[]}'),
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('cp-theme', theme)
  }, [theme])

  useEffect(() => localStorage.setItem('cp-watchlist', JSON.stringify(watchlist)), [watchlist])
  useEffect(() => localStorage.setItem('cp-paper-account', JSON.stringify(paperAccount)), [paperAccount])

  const toggleWatchlist = (id) =>
    setWatchlist((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]))

  const value = useMemo(() => ({
    theme,
    setTheme,
    watchlist,
    toggleWatchlist,
    paperAccount,
    setPaperAccount,
  }), [theme, watchlist, paperAccount])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
