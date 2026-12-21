import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/plus-jakarta-sans'
import "@fontsource-variable/playfair-display"
import "@fontsource-variable/playfair-display/wght-italic.css"
import './index.css'
import { MotionConfig } from 'framer-motion'
import { spring } from './components/Motion'
import App from './App'

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user" transition={spring}>
    <BrowserRouter><App /></BrowserRouter>
  </MotionConfig>
)
