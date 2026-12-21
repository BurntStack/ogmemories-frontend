import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, Gift } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fade, quick, useReduced } from './Motion'

const chapters = [
  ['screens', 'Screens'], ['addons', 'Surprises'], ['process', 'Process'],
  ['faq', 'Track & FAQ'], ['contact', 'Location'],
]
const perks = ['Happy Days · 2–12 Guests', 'Kushi · 2–6 Guests', 'Dolby Atmos Sound',
  '3 Celebrations = ₹100 VIP Off', '4th Floor · GMR & GS Complex']

export function PerkRibbon() {
  const target = useRef(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] })
  const first = useTransform(scrollYProgress, [0, 1], [-60, 60])
  const second = useTransform(scrollYProgress, [0, 1], [60, -60])
  return <div className="perk-ribbon" ref={target}>
    <ul className={reduced ? 'perk-list' : 'sr-only'}>{perks.map(perk => <li key={perk}>{perk}</li>)}</ul>
    {!reduced && [first, second].map((x, row) => <motion.div key={row} aria-hidden="true" style={{ x }}>
      {Array.from({ length: perks.length * 5 }, (_, i) =>
        <span key={i}>{perks[(i + row * 2) % perks.length]}</span>)}
    </motion.div>)}
  </div>
}

export default function ScrollCinemaRail({ count, bookTo }) {
  const reduced = useReduced()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 320, damping: 36 })
  const [active, setActive] = useState(-1)
  const [visible, setVisible] = useState(false)
  const reel = useRef(null)

  useEffect(() => {
    const header = document.querySelector('header')
    const hero = document.querySelector('.hero-bg')
    const sections = chapters.map(([id]) => document.getElementById(id))
    let start, stops
    function update() {
      const pastHero = window.scrollY >= start
      const nearFooter = window.scrollY + window.innerHeight >= stops.at(-1) - 24
      const marker = window.scrollY + window.innerHeight * 0.35
      const chapter = stops.findLastIndex(top => top <= marker)
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      setActive(atEnd ? chapters.length - 1 : pastHero ? Math.max(0, chapter) : -1)
      setVisible(pastHero && !nearFooter)
    }
    function measure() {
      const height = header.offsetHeight
      reel.current.style.top = height + 'px'
      start = hero.getBoundingClientRect().bottom + window.scrollY - height
      stops = sections.map(el => el.getBoundingClientRect().top + window.scrollY)
      update()
    }
    const observer = new ResizeObserver(measure)
    for (const el of [header, hero, ...sections, document.body]) observer.observe(el)
    measure()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', measure)
    }
  }, [])

  return <>
    <motion.div ref={reel} className="cinema-progress" style={{ scaleX: reduced ? scrollYProgress : progress }} />
    {active >= 0 && <div className="cinema-chapter"><b>0{active + 1}</b>{chapters[active][1]}</div>}
    <AnimatePresence>
      {visible && <motion.div className="cinema-actions" initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={reduced ? { duration: 0 } : { ...quick, opacity: fade }}>
        <div>
          {count > 0 && <span><Gift size={15} />{count}<span> add-on{count === 1 ? '' : 's'}</span></span>}
          <Link to="/#track">Track Booking</Link>
          <Link to={bookTo}>Book Now <ArrowRight size={15} /></Link>
        </div>
      </motion.div>}
    </AnimatePresence>
  </>
}
