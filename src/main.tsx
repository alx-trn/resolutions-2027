import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import './styles.css'
import { App } from './App'

// Sans cet écouteur, Safari n'applique pas l'état « appuyé » des boutons au doigt.
addEventListener('touchstart', () => {}, { passive: true })
createRoot(document.getElementById('root')!).render(<App />)
