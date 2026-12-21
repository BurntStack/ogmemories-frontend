import { Cake, Car, Check, CloudFog, Flame, Gift, Plus, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { quick, useReduced } from './Motion'
import { useState } from 'react'
import { money, clock, displayDate } from '../api/client'

export function LoadState({ resource }) {
  if (resource.error) return <p role="alert">{resource.error} <button type="button" className="underline" onClick={resource.reload}>Retry</button></p>
  if (resource.loading) return <p role="status" className="animate-pulse">Loading…</p>
  if (resource.data?.length === 0) return <p>Nothing available right now.</p>
}

function Photo({ src, alt, compact = false, eager = false }) {
  const [failed, setFailed] = useState(null)
  if (!src || failed === src) {
    return <span className="empty-photo">{compact ? null : 'Upload photo in Admin'}</span>
  }
  return <img className="size-full object-cover" src={src} alt={alt} decoding="async"
    loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(src)} />
}

export function ScreenImage({ item, compact = false }) {
  return <Photo src={item.image || item.gallery_images?.[0]?.image}
    alt={compact ? '' : (item.image ? item.name : item.gallery_images?.[0]?.caption || item.name)} compact={compact} eager={!compact} />
}

export const categories = { decoration: 'Decoration', cake: 'Cakes', effect: 'Effects', surprise: 'OG Surprises' }
const categoryIcons = { cake: Cake, decoration: Sparkles, effect: Sparkles, surprise: Gift }
const itemIcons = { 'Coil Fire': Flame, 'Fog Effect': CloudFog, 'Car Surprise': Car }

export function Extra({ item, toggle, selected }) {
  const reduced = useReduced()
  const Icon = itemIcons[item.name] || categoryIcons[item.category] || Gift
  return <article className={'extra ' + item.category + (selected ? ' chosen' : '')}>
    <span className="extra-category"><Icon size={15} />{categories[item.category]}</span>
    <h3>{item.name}</h3>
    <p className="line-clamp-2">{item.description}</p>
    <div className="extra-info">
      <strong>{money(item.price)}</strong>
      <button type="button" className="add-link" aria-pressed={selected} onClick={toggle}
        aria-label={(selected ? 'Remove ' : 'Add ') + item.name + (selected ? ' from booking' : ' to booking')}>
        <AnimatePresence initial={false} mode="wait">
          <motion.span key={String(selected)} className="extra-label"
            initial={reduced ? false : { rotateX: -60, scale: 0.88, opacity: 0 }}
            animate={{ rotateX: 0, scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { rotateX: 55, opacity: 0, transition: { duration: 0.09 } }}
            transition={{ ...quick, damping: 19 }}>
            {selected ? <>Added <Check size={16} /></> : <><Plus size={15} /> Add to Booking</>}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  </article>
}

export function Receipt({ booking, action }) {
  return <div className="receipt">
    <div className="line"><div className="code"><strong>{booking.booking_code}</strong>{action}</div><span className={'badge ' + booking.status}>{booking.status}</span></div>
    <div className="line"><span>{booking.theatre_name}</span>{booking.theatre && <span>{booking.duration_hours} hr · {booking.guest_count} guests</span>}</div>
    <div className="line"><span>{displayDate(booking.booking_date)}</span><span>{clock(booking.start_time)} IST</span></div>
    <div className="line"><span>Add-ons</span><span>{booking.addons.join(', ') || 'None'}</span></div>
    {Number(booking.vip_discount) > 0 && <div className="line vip-saving">VIP discount <span>−{money(booking.vip_discount)}</span></div>}
    <div className="line total">Total <strong>{money(booking.total_amount)}</strong></div>
  </div>
}
