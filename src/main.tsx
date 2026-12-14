import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { muatTema } from './lib/progress'
import './styles/app.css'
import './styles/code.css'
import './styles/sub-bab.css'

document.documentElement.setAttribute('data-theme', muatTema())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
