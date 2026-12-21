import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Crown, ArrowRight } from 'lucide-react'
import { vipLookup, money } from '../api/client'
import { Receipt } from '../components/Shared'

export function VipBanner() {
  return <Link to="/vip" className="vip-banner">
    <strong><Crown size={17} />OG VIP Club</strong>
    <span>Complete 3 celebrations &amp; unlock ₹100 VIP Discount!</span>
    <ArrowRight size={16} />
  </Link>
}

export default function VipPage() {
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function lookup(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setResult(null)
    setError('')
    try {
      setResult(await vipLookup(fields.get('email'), fields.get('code')))
    } catch (err) {
      setError(err.status === 404 ? 'Check your email and use a code from a completed celebration.' : 'Unable to check progress right now. Please try again.')
    } finally { setBusy(false) }
  }
  return <section className="ivory section">
    <div className="wrap panel vip-page">
      <Crown className="gold" size={32} /><h1 className="book-title">OG VIP Club</h1>
      <p>Complete three confirmed celebrations to save ₹100 on future bookings with the same email.</p>
      <form className="grid gap-4 my-6" onSubmit={lookup} onChange={() => { setResult(null); setError('') }}>
        <label>Email address<input name="email" type="email" autoComplete="email" required disabled={busy} /></label>
        <label>Booking code (optional)<input name="code" placeholder="OGM-XXXXXX" disabled={busy} /></label>
        <p className="text-sm">Use a code from a completed celebration to see your history.</p>
        <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Check VIP progress'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && <div aria-live="polite">
        <strong>{result.completed} completed · {result.eligible ? money(result.discount) + ' discount unlocked' : result.remaining + ' to go'}</strong>
        <progress className="w-full my-3" aria-label="VIP progress" value={Math.min(result.completed, result.threshold)} max={result.threshold} />
        <Link className="btn outline-btn w-full" to="/book?mode=theatre">Book Theatre <ArrowRight size={16} /></Link>
        {result.past_bookings?.length > 0 && <h3 className="mt-7">Past celebrations</h3>}
        {result.past_bookings?.map(booking => <Receipt key={booking.booking_code} booking={booking} />)}
      </div>}
    </div>
  </section>
}
