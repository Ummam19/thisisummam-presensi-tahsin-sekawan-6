import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

const clickAudio = new Audio(`${import.meta.env.BASE_URL}click.mp3`)
clickAudio.preload = 'auto'

document.addEventListener(
  'click',
  () => {
    const sound = clickAudio.cloneNode(true) as HTMLAudioElement
    sound.play().catch(() => {})
  },
  true,
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
