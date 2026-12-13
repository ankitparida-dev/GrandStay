import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { GoogleOAuthProvider } from '@react-oauth/google';
import axios from 'axios'; // <-- IMPORT AXIOS

// Set the base URL for all API requests
// It uses VITE_API_URL in production (Vercel) and localhost for local development
axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId="299282677327-0ucqfhcmcv0rv3v655g0qvdkefu8i5pv.apps.googleusercontent.com">
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>,
)