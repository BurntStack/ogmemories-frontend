import { useEffect, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

export const spring = { type: 'spring', stiffness: 260, damping: 24, mass: 0.9 }
export const quick = { ...spring, stiffness: 380, damping: 30 }
export const fade = { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
const MotionLink = motion.create(Link)

function preference(query) {
  const media = window.matchMedia(query)
  const subscribe = notify => {
    media.addEventListener('change', notify)
    return () => media.removeEventListener('change', notify)
  }
  return () => useSyncExternalStore(subscribe, () => media.matches)
}

// MotionConfig handles layout and transform animations. Explicitly gate scroll,
// pointer values, clip masks and SVG strokes too, including live OS changes.
export const useReduced = preference('(prefers-reduced-motion: reduce)')
const useFinePointer = preference('(pointer: fine) and (hover: hover)')

export function usePointerSpring() {
  const reduced = useReduced()
  const fine = useFinePointer()
  const enabled = fine && !reduced
  const targetX = useMotionValue(0)
  const targetY = useMotionValue(0)
  const intensity = useMotionValue(0)
  const x = useSpring(targetX, spring)
  const y = useSpring(targetY, spring)
  const opacity = useSpring(intensity, quick)

  function reset() {
    targetX.set(0)
    targetY.set(0)
    intensity.set(0)
  }
  useEffect(() => {
    if (!enabled) {
      for (const value of [targetX, targetY, intensity, x, y, opacity]) value.jump(0)
    }
  }, [enabled, targetX, targetY, intensity, x, y, opacity])

  function move(event) {
    if (event.pointerType === 'touch') return
    const box = event.currentTarget.getBoundingClientRect()
    const normalize = ratio => Math.min(1, Math.max(-1, 2 * ratio - 1))
    targetX.set(normalize((event.clientX - box.left) / box.width))
    targetY.set(normalize((event.clientY - box.top) / box.height))
    intensity.set(1)
  }
  const events = enabled ? { onPointerMove: move, onPointerLeave: reset, onPointerCancel: reset } : {}
  return { events, enabled, x, y, opacity }
}

export function Magnetic({ to, children, ...props }) {
  const pointer = usePointerSpring()
  const x = useTransform(pointer.x, [-1, 1], [-5, 5])
  const y = useTransform(pointer.y, [-1, 1], [-3, 3])
  const Control = to ? MotionLink : motion.button
  return <Control {...props} {...(to && { to })} {...pointer.events}
    style={pointer.enabled ? { x, y } : undefined}
    whileTap={pointer.enabled ? { scale: 0.975 } : undefined} transition={quick}>
    {children}
  </Control>
}

export function Reveal({ children, index = 0, className, as = 'div' }) {
  const reduced = useReduced()
  const Tag = motion[as]
  return <Tag className={className}
    initial={reduced ? false : { opacity: 0, y: 28, rotateX: 10, transformPerspective: 1400 }}
    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
    viewport={{ once: true, amount: 'some' }}
    transition={{ ...spring, delay: reduced ? 0 : index * 0.055, opacity: { ...fade, delay: reduced ? 0 : index * 0.055 } }}>
    {children}
  </Tag>
}

export function Pill({ group, active, onClick, children }) {
  const reduced = useReduced()
  return <button type="button" className="pill moving-pill" aria-pressed={active} onClick={onClick}>
    {active && <motion.span aria-hidden="true" className="pill-fill"
      layoutId={reduced ? undefined : group} transition={quick} />}
    <span className="relative">{children}</span>
  </button>
}
