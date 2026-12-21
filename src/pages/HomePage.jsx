import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, MapPin, Users, Sparkles, Projector, AudioLines, Sofa, Lamp, CakeSlice, Popcorn, Gem, PartyPopper, Armchair, CalendarDays, Star, Gift, ChevronDown } from 'lucide-react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { HeroStage, Showcase } from '../components/HeroStage'
import ScrollCinemaRail, { PerkRibbon } from '../components/ScrollCinemaRail'
import TiltCard from '../components/TiltCard'
import { Magnetic, Pill, Reveal, quick, fade, useReduced } from '../components/Motion'
import { Extra, categories, LoadState, Receipt, ScreenImage } from '../components/Shared'
import { lookup, money, nowIST } from '../api/client'

function Track() {
  const { state } = useLocation()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function track(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    setResult(null)
    try { setResult(await lookup(form.get('code'), form.get('email'))) }
    catch (err) { setError(err.status === 404 ? 'No match. Check your booking code and email.' : 'Unable to look up your booking. Please try again later.') }
    finally { setBusy(false) }
  }
  return <section id="track" className="ivory"><div className="wrap section grid md:grid-cols-2 gap-8">
    <div><p className="eyebrow">Your reservation</p><h2>Track your booking</h2>
      <p>Enter the code and email you used to book.</p></div>
    <form className="panel grid gap-5" onSubmit={track} onChange={() => { setResult(null); setError('') }}>
      <label>Booking code<input name="code" placeholder="OGM-XXXXXX" required defaultValue={state?.code} disabled={busy} /></label>
      <label>Email address<input name="email" type="email" placeholder="you@example.com" required disabled={busy} /></label>
      <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Track Booking'} <ArrowRight size={17} /></button>
      {error && <p role="alert">{error}</p>}
      {result && <div aria-live="polite"><Receipt booking={result} /></div>}
    </form>
  </div></section>
}

const entrance = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { ...quick, opacity: fade } },
}
const headline = {
  hidden: { ...entrance.hidden, clipPath: 'inset(0 0 100% 0)' },
  visible: { ...entrance.visible, clipPath: 'inset(-8% -3% -8% -3%)',
    transition: { ...quick, opacity: fade, clipPath: { ...fade, duration: 0.42 } } },
}

function QuickCheck({ rooms, current, setCurrent, bookingUrl }) {
  const navigate = useNavigate()
  const today = nowIST().slice(0, 10)
  function submit(event) {
    event.preventDefault()
    const query = new URLSearchParams(new FormData(event.currentTarget))
    navigate(bookingUrl(query))
  }
  return <motion.form variants={entrance} className="quick-check" onSubmit={submit}>
    <h2><CalendarDays size={19} />Quick Availability Check</h2>
    <div className="quick-fields">
      <label>Select Screen
        <select name="theatre" required value={rooms[current]?.id ?? ''}
          onChange={event => setCurrent(event.target.selectedIndex)}>
          {rooms.map(room => <option key={room.id} value={room.id}>
            {room.name} ({room.capacity_min}–{room.capacity_max} Pax)
          </option>)}
        </select>
      </label>
      <label>Select Date<input type="date" name="date" min={today} defaultValue={today} required /></label>
      <label>Duration
        <select name="duration" defaultValue="2">
          <option value="2">2 Hours (Recommended)</option>
          <option value="1">1 Hr</option><option value="3">3 Hrs</option>
        </select>
      </label>
    </div>
    <Magnetic className="btn amber" disabled={!rooms[current]}>Check Available Slots <ArrowRight size={18} /></Magnetic>
  </motion.form>
}

function Feature({ name }) {
  const Icon = /4K|projector/i.test(name) ? Projector : /sound/i.test(name) ? AudioLines :
    /sofa/i.test(name) ? Sofa : /seat/i.test(name) ? Armchair : /light/i.test(name) ? Lamp : Sparkles
  return <span><Icon size={15} />{name}</span>
}

function Screen({ item, bookingUrl }) {
  const [hours, setHours] = useState(1)
  const target = useRef(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-18, 18])
  return <TiltCard className="screen" maxAngle={3.5}>
    <div className="screen-art" ref={target}>
      <motion.div className="absolute inset-x-0" style={{ insetBlock: reduced ? 0 : -18, y: reduced ? 0 : y }}>
        <ScreenImage item={item} />
      </motion.div>
    </div>
    <div className="screen-copy">
      <div className="line items-center"><h3>{item.name}</h3><span className="capacity"><Users size={15} />{item.capacity_min}–{item.capacity_max} guests</span></div>
      <p>{item.description || item.tagline}</p>
      <div className="features">{item.features.map(name => <Feature key={name} name={name} />)}</div>
      <div className="price-row">
        <div role="group" aria-label={item.name + ' duration'} className="flex gap-2">
          {[1, 2, 3].map(n => <Pill key={n} group={'duration-' + item.id} active={hours === n} onClick={() => setHours(n)}>{n} hr{n > 1 && 's'}</Pill>)}
        </div>
        <strong aria-live="polite">{money(item['base_price_' + hours + 'hr'])}</strong>
      </div>
      <Magnetic className="btn w-full" to={bookingUrl({ theatre: item.id, duration: hours })}>Book This Screen <ArrowRight size={17} /></Magnetic>
    </div>
  </TiltCard>
}

function Addons({ addons, selected, setSelected, proceedTo }) {
  function toggle(id) {
    setSelected(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id])
  }
  const reduced = useReduced()
  const [filter, setFilter] = useState('all')
  const items = addons.data?.filter(item => filter === 'all' || item.category === filter)
  return <section className="ivory" id="addons"><div className="wrap section">
    <Reveal><p className="eyebrow">Make it personal</p><h2>Add-ons &amp; OG Surprises</h2></Reveal>
    <div className="filters" role="group" aria-label="Filter add-ons">
      {Object.entries({ all: 'All', ...categories }).map(([value, label]) =>
        <Pill key={value} group="addon-filter" active={filter === value} onClick={() => setFilter(value)}>{label}</Pill>)}
    </div>
    <LoadState resource={addons} />
    <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
      {items?.map((item, i) => <motion.div key={item.id} layout={reduced ? false : 'position'}
          exit={{ opacity: 0, transition: fade }} transition={quick}>
          <Reveal className="h-full" index={i % 3}>
            <Extra item={item} selected={selected.includes(item.id)} toggle={() => toggle(item.id)} />
          </Reveal>
        </motion.div>)}
      </AnimatePresence>
      {items?.length === 0 && addons.data.length > 0 && <p>No extras in this category today.</p>}
    </div>
    <div className="addon-bar">
      <strong aria-live="polite">{selected.length} add-on{selected.length === 1 ? '' : 's'} selected</strong>
      <Link className="btn" to={proceedTo}>Proceed to Booking <ArrowRight size={17} /></Link>
    </div>
  </div></section>
}

const occasions = [[CakeSlice, 'Birthday Celebrations'], [Gem, 'Romantic Proposals'],
  [PartyPopper, 'Anniversaries'], [Popcorn, 'Private Movie Screening'], [Gift, 'Customized Surprises']]
const steps = [
  ['Pick your screen', 'Choose a private theatre, date and start time.'],
  ['Plan the surprise', 'Add a cake, flowers or a personal touch.'],
  ['Check your inbox', 'Get a receipt now and a confirmation once the team approves your request.'],
]
const questions = [
  ['When are you open?', 'Our hours are 10:00 AM to 10:00 PM IST. Choose your date and duration to see available start times.'],
  ['Can I arrive early to set up decorations?', 'Tell us what you need in Special notes when you book. Please wait for the team to confirm your setup time before arriving early.'],
  ['Can I cancel or get a refund?', 'Contact the venue with your booking code to ask about cancellation and refund eligibility. Please confirm the terms with the team before paying.'],
  ['Can I bring my own food or cake?', 'Please check with the venue before bringing food or a cake. You can also add a personalised cake to your booking.'],
]

export default function HomePage({ theatres, addons, selected, setSelected, bookingUrl }) {
  const rooms = theatres.data || []
  const [current, setCurrent] = useState(0)
  const reduced = useReduced()
  const proceedTo = bookingUrl(rooms[current] ? { theatre: rooms[current].id } : {})
  return <>
    <ScrollCinemaRail count={selected.length} bookTo={proceedTo} />
    <HeroStage>
        <motion.div className="hero-copy" initial={reduced ? false : 'hidden'} animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.048 } } }}>
          <motion.span variants={entrance} className="location"><MapPin size={15} />Kishanpura, Hanamkonda</motion.span>
          <motion.h1 variants={reduced ? undefined : headline}>Your Own Private<wbr /> Cinema <em>in Hanamkonda</em></motion.h1>
          <motion.p variants={entrance}>Celebrate with a private 4K screening, Dolby Atmos and personalised décor.</motion.p>
          <QuickCheck bookingUrl={bookingUrl} rooms={rooms} current={current} setCurrent={setCurrent} />
          <motion.div variants={entrance} className="trust">
            <span>4.9<Star fill="currentColor" aria-label="stars" /> (640+ Reviews)</span>
            <span>Pure Private Theatre</span>
            {rooms.length > 0 && <span>From {money(Math.min(...rooms.map(room => Number(room.base_price_1hr))))}/hr</span>}
          </motion.div>
        </motion.div>
        <Showcase rooms={rooms} current={current} setCurrent={setCurrent} />
    </HeroStage>
    <section className="wrap perfect"><h2>Why Choose OG Memories</h2>
      <div>{occasions.map(([Icon, name]) => <span key={name}><Icon size={21} />{name}</span>)}</div>
    </section>
    <section className="wrap section" id="screens">
      <Reveal><p className="eyebrow">Our private theatres</p><h2>Choose your <em>screen</em></h2></Reveal>
      <LoadState resource={theatres} />
      <div className="grid gap-8 mt-9">{rooms.map((item, i) => <Reveal key={item.id} index={i % 3}><Screen bookingUrl={bookingUrl} item={item} /></Reveal>)}</div>
    </section>
    <PerkRibbon />
    <Addons addons={addons} selected={selected} setSelected={setSelected}
      proceedTo={proceedTo} />
    <section id="process" className="wrap section text-center">
      <Reveal><p className="eyebrow">How it works</p><h2>Three simple steps</h2></Reveal>
      <ol className="timeline">{steps.map(([title, text], i) =>
        <Reveal as="li" key={title} index={i}><b>{i + 1}</b><h3>{title}</h3><p>{text}</p></Reveal>)}</ol>
    </section>
    <section id="faq" className="wrap faq">
      <Reveal><p className="eyebrow">Before you book</p><h2>Common questions</h2></Reveal>
      <div>{questions.map(([question, answer], i) => <Reveal key={question} index={i}><details name="faq">
        <summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p>
      </details></Reveal>)}</div>
    </section>
    <Track />
  </>
}
