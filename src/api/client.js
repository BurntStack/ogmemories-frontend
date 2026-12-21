import { useEffect, useState } from 'react'

const rawBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').trim().replace(/\/+$/, '')
const base = /\/api$/i.test(rawBase) ? rawBase : rawBase + '/api'

async function request(path, options = {}) {
  const response = await fetch(base + path, { credentials: 'omit', ...options })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    const message = data?.detail || (data && Object.entries(data).map(([key, value]) =>
      key.replaceAll('_', ' ') + ': ' + value).join(' ')) || 'The booking service is unavailable. Please try again.'
    throw Object.assign(new Error(message), { status: response.status })
  }
  return data
}

export const book = payload => request('/bookings/', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
})
export const lookup = (code, email) => request('/bookings/' + encodeURIComponent(code.trim().toUpperCase()) +
  '/?' + new URLSearchParams({ email: email.trim() }))

export function useResource(path) {
  const [state, setState] = useState({})
  const [version, setVersion] = useState(0)
  const key = path + ':' + version
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    request(path, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setState({ key, data })
    }).catch(err => {
      if (!controller.signal.aborted) {
        console.error('API request failed:', base + path, err)
        const suffix = err?.status ? ` (HTTP ${err.status})` : ''
        setState({ key, error: `Could not load this information${suffix}.` })
      }
    })
    return () => controller.abort()
  }, [path, key])
  return { ...(state.key === key ? state : { loading: !!path }), reload: () => setVersion(v => v + 1) }
}

export const money = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(value)
export const clock = value => {
  const [h, m] = value.split(':')
  return (Number(h) % 12 || 12) + ':' + m + (Number(h) >= 12 ? ' PM' : ' AM')
}
export const displayDate = value => new Date(value + 'T12:00:00').toLocaleDateString('en-IN',
  { day: 'numeric', month: 'short', year: 'numeric' })

export function nowIST() {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 16)
}

export function bookingDate(value) {
  const today = nowIST().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < today) return today
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(value) ? value : today
}

export const adminUrl = new URL('/admin/', new URL(base, window.location.origin)).href
export const vipLookup = (email, code = '') => request('/bookings/vip/?' +
  new URLSearchParams({ email: email.trim() }), {
    headers: code.trim() ? { Authorization: 'Booking ' + code.trim().toUpperCase() } : {},
  })
