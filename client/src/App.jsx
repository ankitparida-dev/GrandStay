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
import MyBookings from './pages/MyBookings';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';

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
        <div className="flex flex-col min-h-screen bg-brandNavy">
          <Navbar
            theme={theme}
            onToggleTheme={() => setTheme(currentTheme => (
              currentTheme === 'dark' ? 'light' : 'dark'
            ))}
          />
          
          {/* MAIN CONTENT AREA */}
          <main className="flex-grow">
            {/* ROUTES MUST BE INSIDE THE ROUTES TAG */}
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/hotels" element={<Hotels />} />
              <Route path="/details/:id" element={<Details />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/my-bookings" element={<MyBookings />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:id" element={<EventDetails />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;