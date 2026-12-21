import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { fade, useReduced } from './components/Motion'
import ServicesPage from './pages/ServicesPage'
import Navbar, { WhatsApp } from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import VipPage, { VipBanner } from './pages/VipPage'
import BookingPage from './pages/BookingPage'
import { useResource } from './api/client'

export default function App() {
  const reduced = useReduced()
  const location = useLocation()
  const theatres = useResource('/theatres/')
  const addons = useResource('/addons/')
  const [selected, setSelected] = useState([])
  function bookingUrl(fields = {}) {
    const query = new URLSearchParams(fields)
    if (selected.length) query.set('addons', selected.join(','))
    return query.size ? '/book?' + query : '/book'
  }
  useEffect(() => {
    const section = document.getElementById(location.hash.slice(1))
    if (section) section.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [location])
  return <>
    <Navbar bookingUrl={bookingUrl()} />
    {['/', '/book', '/services'].includes(location.pathname) && <VipBanner />}
    <motion.main key={location.pathname} initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }} transition={fade}>
      <Routes>
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/vip" element={<VipPage />} />
        <Route path="/" element={<HomePage theatres={theatres} addons={addons}
          selected={selected} setSelected={setSelected} bookingUrl={bookingUrl} />} />
        <Route path="/book" element={<BookingPage onBooked={() => setSelected([])} key={location.key} theatres={theatres} addons={addons} />} />
      </Routes>
    </motion.main>
    <Footer /><WhatsApp floating />
  </>
}
