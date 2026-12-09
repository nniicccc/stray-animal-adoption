import React from 'react'
import { createRoot } from 'react-dom/client'
import { Amplify } from 'aws-amplify'
import outputs from '../amplify_outputs.json'
import App from './App.jsx'
import './index.css'

// Gen 2 backend (Auth + Data). amplify_outputs.json is generated at Amplify
// build time by `ampx generate outputs` (see amplify.jsonc) and is never
// committed; for local builds a placeholder file with the same shape lives
// in the repo root (gitignored) — local runs cannot reach the cloud.
Amplify.configure(outputs)

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
