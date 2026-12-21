import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X, Phone, MessageCircle } from 'lucide-react'

const number = '+91 91000 00000'
const digits = number.replace(/\D/g, '')

const logoSources = [
  'https://jgugpbwgmdsrxzvfcwyi.supabase.co/storage/v1/object/public/ogmemories-media/branding/logo.png',
  '/og-memories.png',
  '/mark.svg',
]

export function Logo() {
  const [srcIndex, setSrcIndex] = useState(0)
  return <Link to="/" className="logo">
    <img
      src={logoSources[srcIndex]}
      width="68"
      height="68"
      alt=""
      decoding="async"
      onError={() => setSrcIndex(i => (i + 1 < logoSources.length ? i + 1 : i))}
    />
    <span>OG MEMORIES<small>PRIVATE THEATRE &amp; CELEBRATIONS</small></span>
  </Link>
}

const whatsapp = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')

export function WhatsApp({ floating = false }) {
  if (!whatsapp) return null
  return <a className={'whatsapp' + (floating ? ' floating-chat' : '')}
    href={'https://wa.me/' + whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
    <MessageCircle size={floating ? 23 : 18} /><span>Chat on WhatsApp</span>
  </a>
}

export function ContactLinks() {
  return <div className="contact-links">
    <a className="phone" href={'tel:+' + digits}><Phone size={16} />{number}</a>
    <WhatsApp />
  </div>
}

export default function Navbar({ bookingUrl }) {
  const [open, setOpen] = useState(false)
  return <header onClick={e => { if (e.target.closest('a')) setOpen(false) }}
    onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
    <div className="header-inner">
      <Logo />
      <nav id="navigation" className={open ? 'open' : ''}>
        <Link to="/#screens">Screens</Link>
        <NavLink to="/services" className="whitespace-nowrap shrink-0">Services</NavLink>
        <Link to="/#track">Track Booking</Link>
        <Link to="/vip">OG Club / Sign In</Link>
        <Link to="/#contact">Contact Us</Link>
        <ContactLinks />
      </nav>
      <div className="nav-actions">
        <ContactLinks />
        <Link to={bookingUrl} className="btn compact">Book Now</Link>
        <button className="menu-toggle" aria-label="Toggle navigation" aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </div>
  </header>
}
