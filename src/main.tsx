import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Audience from './pages/Audience.tsx'

const isAudience = new URLSearchParams(window.location.search).has('audience')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAudience ? <Audience /> : <App />}
  </StrictMode>,
)
