import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import "./overrides.css";
import "./dark.css";
import App from './App.jsx'
import { bootstrapAuth } from './lib/auth';

bootstrapAuth().finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
});
