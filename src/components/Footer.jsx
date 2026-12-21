import { useState } from 'react'
import { ArrowUpRight, Clock3, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminUrl } from '../api/client'
import { Logo, ContactLinks } from './Navbar'

const address = 'GMR & GS Complex, 4th Floor, Kishanpura, Hanamkonda, Telangana'
const coordinates = '18.0112761, 79.55879'
const place = 'https://www.google.co.in/maps/place/OG+Memories+Private+Theatre/@18.0112761,79.55879,17z/data=!4m6!3m5!1s0x3a334f2db6ff289d:0x5f6bb8d44c7eef57!8m2!3d18.0112761!4d79.55879!16s%2Fg%2F11xzc_gsmg'
const embed = 'https://www.google.com/maps?' + new URLSearchParams({ q: coordinates, z: '17', output: 'embed' })

export default function Footer() {
  const [blocked, setBlocked] = useState(false)
  return <footer id="contact"><div className="wrap venue-location">
    <div className="grid justify-items-start gap-5">
      <Logo /><ContactLinks />
      <div className="flex gap-5 font-semibold">
        <Link to="/vip">VIP Club</Link><a href={adminUrl}>Staff ↗</a>
      </div>
      <address className="flex gap-3 not-italic">
        <MapPin size={19} /><span>{address}<small className="block mt-2">{coordinates}</small></span>
      </address>
      <span className="flex items-center gap-3"><Clock3 size={18} />10:00 AM – 10:00 PM IST</span>
      <a className="btn outline-btn" href={place} target="_blank" rel="noopener noreferrer">
        Open Google Maps &amp; Photos <ArrowUpRight size={16} />
      </a>
    </div>
    <div className="map-frame">
      {blocked ? <a href={place} target="_blank" rel="noopener noreferrer">Map unavailable. Open Google Maps ↗</a> :
        <iframe title="OG Memories Private Theatre in Kishanpura" loading="lazy" src={embed}
          allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onError={() => setBlocked(true)} />}
    </div>
  </div></footer>
}
