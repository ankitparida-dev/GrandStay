import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { GoogleOAuthProvider } from '@react-oauth/google';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* PASTE YOUR GOOGLE CLIENT ID HERE */}
    <GoogleOAuthProvider clientId="299282677327-0ucqfhcmcv0rv3v655g0qvdkefu8i5pv.apps.googleusercontent.com">
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>,
)