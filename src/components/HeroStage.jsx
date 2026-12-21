import { motion, useScroll, useTransform, useVelocity, useSpring } from 'framer-motion'
import { useRef } from 'react'
import { Check } from 'lucide-react'
import { ScreenImage } from './Shared'
import { spring, usePointerSpring, useReduced, fade } from './Motion'

export function HeroStage({ children }) {
  const stage = useRef(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 105])
  const x = useTransform(scrollYProgress, [0, 1], [0, -56])
  return <section ref={stage} className="hero-bg">
    <motion.div aria-hidden="true" className="champagne-glow" style={reduced ? undefined : { x, y }} />
    <div className="wrap hero">{children}</div>
  </section>
}

export function Showcase({ rooms, current, setCurrent }) {
  const room = rooms[current]
  const { events, enabled, x, y, opacity } = usePointerSpring()
  const velocity = useSpring(useVelocity(x), spring)
  const rotateX = useTransform(y, [-1, 1], [4, -4])
  const rotateY = useTransform(() => Math.max(-6, Math.min(6, x.get() * 5 + velocity.get() * 0.09)))
  const photoX = useTransform(x, [-1, 1], [9, -9])
  const photoY = useTransform(y, [-1, 1], [7, -7])
  const sweep = useTransform(x, [-1, 1], ['-65%', '65%'])
  return <div className="showcase" {...events}>
    <motion.div className="hero-rig" style={enabled ? { rotateX, rotateY } : undefined}>
      <div className="hero-art">
        {room && <motion.div className="hero-photo" key={room.id} initial={{ opacity: 0 }}
          animate={{ opacity: 1 }} transition={fade}
          style={enabled ? { x: photoX, y: photoY, scale: 1.045 } : undefined}>
          <ScreenImage item={room} />
        </motion.div>}
        {enabled && <div className="edge-mask" aria-hidden="true">
          <motion.div className="edge-light" style={{ x: sweep, opacity }} />
        </div>}
      </div>
      <div className="room-switch" role="group" aria-label="Choose a screen"
        style={enabled ? { transform: 'translateZ(36px)' } : undefined}>
        {rooms.map((item, i) => <button key={item.id} type="button" aria-pressed={i === current} onClick={() => setCurrent(i)}>
          <span className="room-thumb"><ScreenImage item={item} compact /></span>
          <span>{item.name} Screen<small>({item.capacity_min}–{item.capacity_max} Pax)</small></span>
          <span className="indicator">{i === current && <Check size={13} />}</span>
        </button>)}
      </div>
    </motion.div>
  </div>
}
