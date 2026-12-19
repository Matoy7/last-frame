import '@fontsource-variable/heebo/index.css'
import '../../src/styles/tokens.css'
import '../../src/styles/base.css'
import '../../src/components/ui.css'
import './admin.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
