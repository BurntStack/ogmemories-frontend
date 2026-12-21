import { ArrowRight, Gift, Projector } from 'lucide-react'
import TiltCard from '../components/TiltCard'
import { Magnetic, Reveal } from '../components/Motion'

const services = [
  {
    title: 'Theatre',
    icon: Projector,
    summary: 'Enjoy a private 4K screen with Dolby Atmos at Happy Days or Kushi.',
    action: 'Book Theatre',
    mode: 'theatre',
  },
  {
    title: 'Surprises',
    icon: Gift,
    summary: 'Choose OG Surprise packages, cakes, coil fire, fog, flower shots or a custom setup.',
    action: 'Book Surprise',
    mode: 'surprise',
  },
]

export default function ServicesPage() {
  return <section className="ivory section">
    <div className="wrap services-hub">
      <h1 className="book-title text-center">Our Services</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {services.map(({ title, icon: Icon, summary, action, mode }, index) =>
          <Reveal key={mode} index={index}><TiltCard className="panel service-card">
            <span className="service-icon"><Icon size={30} strokeWidth={1.6} aria-hidden="true" /></span>
            <h2>{title}</h2>
            <p>{summary}</p>
            <Magnetic className="btn" to={'/book?mode=' + mode}>
              {action} <ArrowRight size={18} aria-hidden="true" />
            </Magnetic>
          </TiltCard></Reveal>
        )}
      </div>
    </div>
  </section>
}
