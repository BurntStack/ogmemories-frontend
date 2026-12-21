import { useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { spring, quick, fade, useReduced } from '../components/Motion'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowLeft, CalendarDays, Check, Copy, ChevronDown, Sun, Sunset, Moon, Sunrise } from 'lucide-react'
import { book, useResource, money, clock, displayDate, nowIST, bookingDate } from '../api/client'
import { Extra, LoadState, Receipt } from '../components/Shared'

const times = Array.from({ length: 13 }, (_, i) => (10 + i) + ':00')
const groups = [
  ['Morning', Sunrise, times.slice(0, 2)],
  ['Afternoon', Sun, times.slice(2, 7)],
  ['Evening', Sunset, times.slice(7, 10)],
  ['Late Night', Moon, times.slice(10)],
]
const occasions = {
  birthday: 'Birthday', anniversary: 'Anniversary', proposal: 'Proposal',
  bride_groom_to_be: 'Bride/Groom to Be', friends_hangout: 'Friends Hangout', other: 'Other',
}

const slide = {
  enter: direction => ({ x: 34 * direction, rotateY: 4 * direction, opacity: 0 }),
  center: { x: 0, rotateY: 0, opacity: 1, transition: { ...quick, opacity: fade } },
  leave: direction => ({ x: -20 * direction, rotateY: -3 * direction, opacity: 0,
    transition: { ...fade, duration: 0.13 } }),
}

function Confirmation({ result }) {
  const reduced = useReduced()
  const [copyState, setCopyState] = useState('Copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(result.booking_code)
      setCopyState('Copied')
    } catch {
      setCopyState('Select code to copy')
    }
  }
  return <div className="ivory py-16 px-4"><motion.div className="panel confirmation mx-auto max-w-xl"
    initial={reduced ? false : { opacity: 0, scale: 0.92, rotateX: 9, transformPerspective: 1400 }}
    animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ ...spring, damping: 21 }}>
    <svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true" className="mb-5" fill="none" stroke="#B8860B">
      <circle cx="24" cy="24" r="21" strokeWidth="2" fill="#fff8e7" />
      <motion.path d="M14 24l7 7 14-15" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }}
        transition={{ ...fade, duration: reduced ? 0 : 0.42, delay: reduced ? 0 : 0.16 }} />
    </svg>
    <h2>Booking received</h2>
    <p>Save your booking code. The venue will confirm your request by email.</p>
    <Receipt booking={result} action={<button type="button" className="copy" onClick={copy} aria-live="polite">
      {copyState === 'Copied' ? <Check size={14} /> : <Copy size={14} />}{copyState}
    </button>} />
    <p className="text-sm mb-2">Receipt email · {result.email_sent.customer ? 'Sent' : 'Not sent — keep this code to check your status.'}</p>
    <p className="text-sm mb-6">Theatre alert · {result.email_sent.admin ? 'Sent' : 'Not sent'}</p>
    <Link className="btn w-full" to="/#track" state={{ code: result.booking_code }}>Track Booking <ArrowRight size={17} /></Link>
  </motion.div></div>
}

export default function BookingPage({ theatres, addons, onBooked }) {
  const [params] = useSearchParams()
  const surprise = params.get('mode') === 'surprise'
  const steps = surprise ? ['Date & Time', 'Packages', 'Details'] : ['Screen & Slot', 'Add-ons', 'Details']
  const [email, setEmail] = useState('')
  const [applyVip, setApplyVip] = useState(false)
  const [id, setId] = useState(params.get('theatre'))
  const room = theatres.data?.find(t => String(t.id) === id) || theatres.data?.[0]
  const [day, setDay] = useState(() => bookingDate(params.get("date")))
  const [hours, setHours] = useState([2, 3].includes(Number(params.get('duration'))) ? Number(params.get('duration')) : 1)
  const reduced = useReduced()
  const [direction, setDirection] = useState(1)
  const [leaving, setLeaving] = useState(false)
  const [details, setDetails] = useState({})
  function field(name, fallback = '') {
    return {
      name,
      value: details[name] ?? fallback,
      onChange: event => setDetails({ ...details, [name]: event.target.value }),
    }
  }
  const [step, setStep] = useState(0)
  const [reached, setReached] = useState(0)
  const [slot, setSlot] = useState('')
  const [selected, setSelected] = useState(() => (params.get('addons') || '').split(',').map(Number).filter(Boolean))
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const progress = useRef(null)
  const availability = useResource(!surprise && room && day && !result ? '/bookings/availability/?' +
    new URLSearchParams({ theatre_id: room.id, date: day, duration: hours }) : null)
  const extras = addons.data?.filter(a => selected.includes(a.id)) || []
  const priceKey = 'base_price_' + hours + 'hr'
  const base = surprise ? 0 : availability.data?.pricing[priceKey] ?? room?.[priceKey]
  const subtotal = extras.reduce((sum, item) => sum + Number(item.price), Number(base))
  const vip = useResource(applyVip && !result ? '/bookings/vip/?' + new URLSearchParams({ email }) : null)
  const discount = vip.data?.eligible ? Math.min(subtotal, Number(vip.data.discount)) : 0
  const total = subtotal - discount
  const available = (surprise ? times : availability.data?.available_slots || []).filter(time => day + 'T' + time > nowIST())
  const needsPackage = surprise && step > 0 && !extras.length

  function goTo(next) {
    if (step === next || leaving) return
    setDirection(next > step ? 1 : -1)
    setLeaving(true)
    setStep(next)
    setReached(old => Math.max(old, next))
    progress.current.focus({ preventScroll: true })
    progress.current.scrollIntoView({ block: 'start' })
  }
  function resetSlot() {
    setReached(0)
    setSlot('')
    setError('')
  }
  async function submit(e) {
    e.preventDefault()
    if (busy || leaving || needsPackage || vip.loading) return
    if (!available.includes(slot) || day + 'T' + slot <= nowIST()) {
      resetSlot()
      setError('Please choose an available start time.')
      goTo(0)
      return
    }
    if (step < 2) {
      goTo(step + 1)
      return
    }
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    setError('')
    try {
      const reservation = surprise ? { mode: 'surprise' } : {
        mode: 'theatre', guest_count: Number(fields.guest_count), theatre: room.id, duration_hours: hours,
      }
      const response = await book({
        ...fields, ...reservation, booking_date: day, start_time: slot, addons: extras.map(a => a.id),
        apply_vip_discount: applyVip, ...(applyVip && { vip_email: email }),
      })
      setResult(response)
      onBooked()
      window.scrollTo(0, 0)
    } catch (err) {
      if (err.status === 409) {
        resetSlot()
        availability.reload()
        setError('That time was just booked. Please pick another available slot.')
        goTo(0)
      } else {
        setError(err.status ? err.message : 'Connection interrupted. Check your email before trying again.')
      }
    } finally { setBusy(false) }
  }

  const nextButton = <button type="submit" className="btn next" disabled={busy || leaving || needsPackage || vip.loading || !available.includes(slot) || (step > 0 && addons.loading)}>
    {busy ? 'Submitting…' : step === 2 ? 'Confirm Booking' : 'Continue'} <ArrowRight size={17} />
  </button>
  return <AnimatePresence mode="wait" initial={false}>
    {result ? <Confirmation key="confirmation" result={result} /> :
    <motion.div key="wizard" className="ivory booking" exit={{ opacity: 0 }} transition={reduced ? { duration: 0 } : fade}><div className="wrap section">
    <p className="eyebrow">OG Memories · Hanamkonda</p><h1 className="book-title">{surprise ? 'Book a surprise' : 'Book a screen'}</h1>
    {!surprise && <LoadState resource={theatres} />}
    {(surprise || room) && <form onSubmit={submit} className="booking-grid">
      <div className="min-w-0">
        <ol className="progress" ref={progress} tabIndex={-1} aria-label="Booking progress">
          {steps.map((title, i) => <li key={title}>
            <button type="button" onClick={() => goTo(i)} aria-current={step === i ? 'step' : undefined}
              disabled={busy || leaving || i > reached || (surprise && i === 2 && !extras.length)} className={i < step ? 'done' : ''}>
              <b>{i < step ? <Check size={16} /> : i + 1}</b>{title}
            </button>
          </li>)}
        </ol>
        <fieldset disabled={busy || leaving || !!result} className="min-w-0 step-stage">
        <AnimatePresence mode="wait" initial={false} custom={direction} onExitComplete={() => setLeaving(false)}>
          <motion.div key={step} variants={reduced ? undefined : slide} custom={direction}
            initial="enter" animate="center" exit="leave">
            {step === 0 && <section className="panel grid gap-5">
              <h3>{surprise ? 'When is the celebration?' : 'Screen & schedule'}</h3>
              {surprise && <p>Choose a preferred time. Our team will confirm the arrangements. No screen is reserved.</p>}
              {error && !slot && <p role="alert">{error}</p>}
              <div className="fields">
                {!surprise && <label>Screen<select value={room.id} onChange={e => { setId(e.target.value); setDetails({ ...details, guest_count: undefined }); resetSlot() }}>
                  {theatres.data.map(t => <option key={t.id} value={t.id}>{t.name} · {t.capacity_min}–{t.capacity_max} guests</option>)}
                </select></label>}
                <label>Date<input type="date" min={nowIST().slice(0, 10)} required value={day} onChange={e => { setDay(e.target.value); resetSlot() }} /></label>
              </div>
              {!surprise && <div><strong>Duration</strong><div className="grid grid-cols-3 gap-2 mt-2">
                {[1, 2, 3].map(n => <button key={n} type="button" className="pill" aria-pressed={hours === n}
                  onClick={() => { setHours(n); resetSlot() }}>{n} hr{n > 1 && 's'}</button>)}
              </div></div>}
              <div><strong>{surprise ? 'Preferred time' : 'Start time'} · IST</strong>
                <LoadState resource={availability} />
                {(surprise || availability.data) && !available.length && <p role="status">No remaining slots. Choose another date or duration.</p>}
                {groups.map(([name, Icon, slots]) => <div className="slot-row" key={name}>
                  <span><Icon size={16} />{name}</span>
                  <div>{slots.map(t => <button key={t} className="pill" type="button" aria-pressed={slot === t}
                    disabled={!available.includes(t)} onClick={() => { setSlot(t); setError('') }}>{clock(t)}</button>)}</div>
                </div>)}
              </div>
            </section>}
            {step === 1 && <section className="panel">
              <h3>Add-ons &amp; surprises</h3>
              <p className="my-3">{surprise ? 'Select at least one package or add-on.' : 'Optional · Select any extras for your celebration.'}</p>
              <LoadState resource={addons} />
              <div className="grid sm:grid-cols-2 gap-3">{addons.data?.map(item => <Extra key={item.id} item={item} selected={selected.includes(item.id)}
                toggle={() => setSelected(ids => ids.includes(item.id) ? ids.filter(id => id !== item.id) : [...ids, item.id])} />)}</div>
            </section>}
            {step === 2 && <section className="panel grid gap-5">
              <h3>{surprise ? 'Contact & occasion' : 'Guests & occasion'}</h3>
              <div className="fields">
                <label>Full name<input required {...field('customer_name')} autoComplete="name" maxLength={150} /></label>
                <label>Email address<input required type="email" name="customer_email" value={email} onChange={e => { setEmail(e.target.value); setApplyVip(false) }} autoComplete="email" maxLength={254} /></label>
                <label>Phone number<input required type="tel" {...field('customer_phone')} autoComplete="tel" maxLength={25} /></label>
                {!surprise && <label>Guests ({room.capacity_min}–{room.capacity_max})<input key={room.id} type="number" {...field('guest_count', room.capacity_min)} min={room.capacity_min} max={room.capacity_max} required /></label>}
              </div>
              <div className="vip-check">
                <label><input type="checkbox" checked={applyVip} disabled={!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)}
                  onChange={e => setApplyVip(e.target.checked)} />Apply my ₹100 VIP discount if eligible</label>
                <div aria-live="polite">
                  {!applyVip && <p>Enter your booking email to check your VIP benefit.</p>}
                  <LoadState resource={vip} />
                  {vip.data && <p>{vip.data.eligible ? 'VIP discount applied.' : 'You need ' + vip.data.remaining + ' more completed celebrations.'}</p>}
                </div>
              </div>
              <label>Occasion<select {...field('occasion')} required><option value="" disabled>Select occasion</option>
                {Object.entries(occasions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select></label>
              <label>Special notes (optional)<textarea rows="3" {...field('special_notes')} /></label>
            </section>}
          </motion.div>
        </AnimatePresence>
        {step > 0 && <button type="button" className="back" onClick={() => goTo(step - 1)}><ArrowLeft size={16} /> Back to {steps[step - 1]}</button>}
        </fieldset>
      </div>
      <aside id="summary" className="panel summary">
        <h3>Your booking</h3>
        <div className="flex items-center gap-2 text-sm my-5"><CalendarDays size={16} />{day && displayDate(day)} · {slot ? clock(slot) + ' IST' : 'Choose a time'}</div>
        {surprise ? <strong>Surprise only · No theatre hire</strong> :
          <div className="line">{room.name} · {hours} hr <strong>{money(base)}</strong></div>}
        {extras.map(a => <div key={a.id} className="line">{a.name}<span>{money(a.price)}</span></div>)}
        {discount > 0 && <div className="line vip-saving">VIP discount <span>−{money(discount)}</span></div>}
        <div className="line total" aria-live="polite">Estimate <strong>{money(total)}</strong></div>
        <p className="text-sm">We’ll calculate the final total when you submit. Your request is subject to venue approval.</p>
        {error && slot && <p className="mt-4" role="alert">{error}</p>}
        {nextButton}
      </aside>
      <div className="mobile-bar">
        <button type="button" onClick={() => document.getElementById('summary').scrollIntoView()}>
          <small>Estimate <ChevronDown size={13} /></small><strong>{money(total)}</strong>
        </button>
        {nextButton}
      </div>
    </form>}
  </div></motion.div>}
  </AnimatePresence>
}
