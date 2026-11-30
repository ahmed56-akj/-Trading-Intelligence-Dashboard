import axios from 'axios'

const api = axios.create({
  baseURL: 'https://api.coingecko.com/api/v3',
  timeout: 15000,
})

const cache = new Map()
const CACHE_MS = 60 * 1000

async function getCached(key, request) {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.time < CACHE_MS) return hit.data
  try {
    const { data } = await request()
    cache.set(key, { data, time: Date.now() })
    return data
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error('Market data is temporarily unavailable. Please try again.')
    }
    throw new Error('Unable to load market data.')
  }
}

export function getMarkets(page = 1, perPage = 40) {
  return getCached(`markets-${page}-${perPage}`, () =>
    api.get('/coins/markets', {
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: perPage,
        page,
        sparkline: true,
        price_change_percentage: '24h,7d,30d',
      },
    }),
  )
}

export function getGlobal() {
  return getCached('global', () => api.get('/global'))
}

export function getCoin(id) {
  return getCached(`coin-${id}`, () =>
    api.get(`/coins/${id}`, {
      params: { localization: false, tickers: false, market_data: true, community_data: false, developer_data: false },
    }),
  )
}

export function getChart(id, days = 7) {
  return getCached(`chart-${id}-${days}`, () =>
    api.get(`/coins/${id}/market_chart`, {
      params: { vs_currency: 'usd', days },
    }),
  )
}

export function getSimplePrices(ids) {
  return getCached(`simple-${ids.join(',')}`, () =>
    api.get('/simple/price', {
      params: {
        ids: ids.join(','),
        vs_currencies: 'usd',
        include_24hr_change: true,
        include_24hr_vol: true,
        include_market_cap: true,
      },
    }),
  )
}
