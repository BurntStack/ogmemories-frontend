import { motion, useTransform } from 'framer-motion'
import { usePointerSpring } from './Motion'

export default function TiltCard({ className, children, maxAngle = 8 }) {
  const { events, enabled, x, y, opacity } = usePointerSpring()
  const rotateX = useTransform(y, [-1, 1], [maxAngle, -maxAngle])
  const rotateY = useTransform(x, [-1, 1], [-maxAngle, maxAngle])
  const lightX = useTransform(x, [-1, 1], ['-50%', '50%'])
  const lightY = useTransform(y, [-1, 1], ['-50%', '50%'])
  return <div className="tilt-stage" {...events}>
    <motion.article className={'tilt-surface ' + className} style={enabled ? { rotateX, rotateY } : undefined}>
      {enabled && <div className="sheen-mask" aria-hidden="true">
        <motion.div className="card-sheen" style={{ x: lightX, y: lightY, opacity }} />
      </div>}
      <div className="tilt-slot" style={enabled ? { transform: 'translateZ(28px)' } : undefined}>
        {children}
      </div>
    </motion.article>
  </div>
}
