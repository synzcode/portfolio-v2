import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Bento } from './bento/Bento'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Bento />
  </StrictMode>,
)
