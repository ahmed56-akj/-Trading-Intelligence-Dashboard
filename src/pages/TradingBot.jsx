import { useEffect, useRef, useState } from 'react'
import { Send, Bot, Trash2, ShieldCheck } from 'lucide-react'
import { useMarkets } from '../hooks/useMarkets'
import { useApp } from '../context/AppContext'
import { getChart } from '../services/cryptoApi'
import { formatCompact, formatPercent, formatPrice } from '../utils/format'
import { analyzeWithGemini, isGeminiConfigured } from '../services/geminiApi'

export default function TradingBot() {
  const { markets, loading } = useMarkets()
  const { paperAccount, setPaperAccount } = useApp()
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Crypto analysis assistant ready. Ask about a coin, market performance, gainers, losers or volume.' },
  ])
  const [input, setInput] = useState('')
  const [selectedId, setSelectedId] = useState('bitcoin')
  const [action, setAction] = useState('BUY')
  const [amount, setAmount] = useState('500')
  const endRef = useRef(null)

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages])

  function findCoin(text) {
    const lower = text.toLowerCase()
    return markets.find((coin) => lower.includes(coin.id) || lower.includes(coin.symbol.toLowerCase())) ||
      markets.find((coin) => lower.includes(coin.name.toLowerCase()))
  }

  async function analyze(text) {
    const lower = text.toLowerCase()
    if (/gainer|top gain/.test(lower)) {
      const sorted = [...markets].sort((a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0)).slice(0, 3)
      return sorted.length ? `Top gainers: ${sorted.map((coin) => `${coin.name} (${formatPercent(coin.price_change_percentage_24h)})`).join(', ')}.` : 'Top gainer data is unavailable.'
    }
    if (/loser|top los/.test(lower)) {
      const sorted = [...markets].sort((a, b) => (a.price_change_percentage_24h || 0) - (b.price_change_percentage_24h || 0)).slice(0, 3)
      return sorted.length ? `Top losers: ${sorted.map((coin) => `${coin.name} (${formatPercent(coin.price_change_percentage_24h)})`).join(', ')}.` : 'Top loser data is unavailable.'
    }
    if (/highest volume|most volume/.test(lower)) {
      const coin = [...markets].sort((a, b) => (b.total_volume || 0) - (a.total_volume || 0))[0]
      return coin ? `${coin.name} has the highest 24h volume in the loaded market at ${formatCompact(coin.total_volume)}.` : 'Volume data is unavailable.'
    }
    if (/market cap/.test(lower)) {
      const coin = [...markets].sort((a, b) => (b.market_cap || 0) - (a.market_cap || 0))[0]
      return coin ? `${coin.name} has the highest market cap in the loaded data at ${formatCompact(coin.market_cap)}.` : 'Market cap data is unavailable.'
    }
    if (/compare/.test(lower) || /versus| vs /.test(lower)) {
      const mentioned = markets.filter((coin) => lower.includes(coin.id) || lower.includes(coin.symbol.toLowerCase()) || lower.includes(coin.name.toLowerCase()))
      if (mentioned.length >= 2) {
        const [a, b] = mentioned
        try {
          const [ca, cb] = await Promise.all([getChart(a.id, 30), getChart(b.id, 30)])
          const pa = ca.prices?.[0]?.[1]; const ea = ca.prices?.at(-1)?.[1]
          const pb = cb.prices?.[0]?.[1]; const eb = cb.prices?.at(-1)?.[1]
          const ra = pa ? ((ea / pa - 1) * 100) : null
          const rb = pb ? ((eb / pb - 1) * 100) : null
          return `${a.name} is at ${formatPrice(a.current_price)}, while ${b.name} is at ${formatPrice(b.current_price)}. Over 30 days, ${a.name} returned ${formatPercent(ra)}, compared with ${formatPercent(rb)} for ${b.name}.`
        } catch {
          return `${a.name} is at ${formatPrice(a.current_price)}, while ${b.name} is at ${formatPrice(b.current_price)}. Historical comparison data is temporarily unavailable.`
        }
      }
    }
    const coin = findCoin(text)
    if (coin) {
      if (/price|current/.test(lower)) return `${coin.name} is currently trading at ${formatPrice(coin.current_price)}, with a 24h change of ${formatPercent(coin.price_change_percentage_24h)}.`
      return `${coin.name} is currently trading at ${formatPrice(coin.current_price)}. 24h performance: ${formatPercent(coin.price_change_percentage_24h)}. Market cap: ${formatCompact(coin.market_cap)}. 24h volume: ${formatCompact(coin.total_volume)}.`
    }
    return 'I can analyze a loaded coin, compare two coins, or show gainers, losers, volume and market-cap leaders. Try “Analyze Solana” or “Compare ETH with BTC.”'
  }

  async function send(event) {
    event?.preventDefault?.()
    const text = input.trim()
    if (!text) return
    setMessages((items) => [...items, { role: 'user', text }])
    setInput('')
    let response = await analyze(text)
    const coin = findCoin(text)
    if (isGeminiConfigured() && (/analy|insight|outlook|sentiment|risk|buy|sell|trend/.test(text.toLowerCase())) && coin) {
      try {
        const payload = {
          name: coin.name,
          symbol: coin.symbol?.toUpperCase(),
          current_price_usd: coin.current_price,
          change_24h_percent: coin.price_change_percentage_24h,
          market_cap_usd: coin.market_cap,
          volume_24h_usd: coin.total_volume,
          high_24h_usd: coin.high_24h,
          low_24h_usd: coin.low_24h,
        }
        const ai = await analyzeWithGemini(`Provide a concise crypto trading analysis of this supplied data only. Return JSON with sentiment, confidence, summary, strengths, risks, key_levels, short_term_outlook, comparison_reason. Data: ${JSON.stringify(payload)}`)
        response = `${ai.summary || 'Gemini analysis completed.'}\n\nSentiment: ${ai.sentiment || 'neutral'}\nConfidence: ${ai.confidence ?? 'Not provided'}%\nRisks: ${Array.isArray(ai.risks) ? ai.risks.join('; ') : 'Not provided'}\nShort-term outlook: ${ai.short_term_outlook || 'Not provided'}\n\nThis is informational analysis, not a trade instruction.`
      } catch (err) {
        response = `${response}\n\nAI insight unavailable: ${err.message}`
      }
    }
    setMessages((items) => [...items, { role: 'bot', text: response }])
  }

  function executePaperTrade() {
    const coin = markets.find((item) => item.id === selectedId)
    const dollars = Number(amount)
    if (!coin?.current_price || !dollars || dollars <= 0) return
    setPaperAccount((account) => {
      const positions = [...account.positions]
      const existing = positions.find((position) => position.id === coin.id)
      if (action === 'BUY') {
        if (dollars > account.cash) return account
        const quantity = dollars / coin.current_price
        if (existing) {
          const totalCost = existing.quantity * existing.average + quantity * coin.current_price
          existing.quantity += quantity
          existing.average = totalCost / existing.quantity
        } else positions.push({ id: coin.id, name: coin.name, symbol: coin.symbol, quantity, average: coin.current_price })
        return { cash: account.cash - dollars, positions }
      }
      if (!existing || existing.quantity * coin.current_price < dollars) return account
      const quantity = dollars / coin.current_price
      existing.quantity -= quantity
      return { cash: account.cash + dollars, positions: existing.quantity <= 0.0000001 ? positions.filter((position) => position.id !== coin.id) : positions }
    })
  }

  const selected = markets.find((coin) => coin.id === selectedId)
  const position = paperAccount.positions.find((item) => item.id === selectedId)

  return (
    <div className="page bot-page">
      <div className="page-heading"><div><span className="section-kicker">PAPER TRADING ASSISTANT</span><h1>Trading workspace</h1></div><span className="live-badge"><ShieldCheck size={13} /> Simulation only</span></div>
      <div className="bot-layout">
        <aside className="bot-sidebar"><h3>Market selector</h3><select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} disabled={loading}>{markets.map((coin) => <option value={coin.id} key={coin.id}>{coin.name}</option>)}</select>{selected && <div className="bot-selected"><img src={selected.image} alt="" /><div><strong>{selected.name}</strong><small>{formatPrice(selected.current_price)}</small></div><span className={Number(selected.price_change_percentage_24h) >= 0 ? 'positive' : 'negative'}>{formatPercent(selected.price_change_percentage_24h)}</span></div>}<h3>Suggested prompts</h3>{['Analyze Bitcoin','Analyze Solana','Compare ETH with BTC','Show top gainers','Which coin has the highest volume?'].map((prompt) => <button type="button" key={prompt} onClick={() => setInput(prompt)}>{prompt}</button>)}</aside>
        <section className="chat-panel"><div className="chat-header"><span><Bot size={16} /> Analysis & Paper Trading</span><button type="button" onClick={() => setMessages([{ role: 'bot', text: 'Conversation cleared. What would you like to analyze?' }])}><Trash2 size={15} /> Clear</button></div><div className="chat-messages">{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><span>{message.role === 'bot' ? 'CP' : 'You'}</span><p>{message.text}</p></div>)}<div ref={endRef} /></div><form className="chat-input" onSubmit={send}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about a coin or market..." /><button type="submit" aria-label="Send"><Send size={17} /></button></form></section>
        <aside className="paper-panel"><h3>Paper trading</h3><span className="paper-badge">SIMULATION ONLY</span><div className="balance"><small>Starting / available cash</small><strong>{formatPrice(paperAccount.cash)}</strong></div><label>Selected coin<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>{markets.map((coin) => <option value={coin.id} key={coin.id}>{coin.name}</option>)}</select></label><div className="trade-actions"><button type="button" className={action === 'BUY' ? 'buy active' : 'buy'} onClick={() => setAction('BUY')}>BUY</button><button type="button" className={action === 'SELL' ? 'sell active' : 'sell'} onClick={() => setAction('SELL')}>SELL</button></div><label>Amount in USD<input type="number" min="0" value={amount} onChange={(event) => setAmount(event.target.value)} /></label><button className="btn primary trade-submit" type="button" onClick={executePaperTrade}>Place paper {action.toLowerCase()}</button><div className="position-summary"><span>Position size</span><strong>{position ? `${position.quantity.toFixed(6)} ${position.symbol?.toUpperCase()}` : 'No position'}</strong><span>Average entry</span><strong>{position ? formatPrice(position.average) : 'Data unavailable'}</strong><span>Current value</span><strong>{position && selected ? formatPrice(position.quantity * selected.current_price) : 'Data unavailable'}</strong><span>Unrealized P/L</span><strong className={position && selected && selected.current_price >= position.average ? 'positive' : 'negative'}>{position && selected ? formatPrice(position.quantity * (selected.current_price - position.average)) : 'Data unavailable'}</strong></div></aside>
      </div>
    </div>
  )
}
