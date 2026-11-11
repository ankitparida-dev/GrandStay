import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Page Imports
import Home from './pages/Home';
import Hotels from './pages/Hotels';
import Details from './pages/Details';
import Auth from './pages/Auth';
import Admin from './pages/Admin';
import MyBookings from './pages/MyBookings'; // <-- NEW IMPORT

function App() {
  const [theme, setTheme] = useState(() => (
    window.localStorage.getItem('grandstay-theme') === 'dark' ? 'dark' : 'light'
  ));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('grandstay-theme', theme);
  }, [theme]);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar
          theme={theme}
          onToggleTheme={() => setTheme(currentTheme => (
            currentTheme === 'dark' ? 'light' : 'dark'
          ))}
        />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/details/:id" element={<Details />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/admin" element={<Admin />} />
          
          {/* NEW ROUTE */}
          <Route path="/my-bookings" element={<MyBookings />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;