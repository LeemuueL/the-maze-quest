import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import LandingPage from './LandingPage.jsx'
import AboutPage from './AboutPage.jsx'
import { WalletProviders } from './WalletProviders.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/quest"
          element={
            <WalletProviders>
              <App />
            </WalletProviders>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
