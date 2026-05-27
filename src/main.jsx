import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'

// When a deploy ships new hashed chunks, an open/cached tab may try to import
// a chunk that 404s — leaving the app stuck loading. Reload once (guarded
// against loops) to pull the fresh index.html and bundle.
window.addEventListener('vite:preloadError', () => {
  if (!sessionStorage.getItem('chunk-reloaded')) {
    sessionStorage.setItem('chunk-reloaded', '1')
    window.location.reload()
  }
})
window.addEventListener('load', () => sessionStorage.removeItem('chunk-reloaded'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
