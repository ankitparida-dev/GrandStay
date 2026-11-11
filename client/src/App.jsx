import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';

// Page Imports
import Home from './pages/Home';
import Hotels from './pages/Hotels';
import Details from './pages/Details';
import Auth from './pages/Auth';
import Admin from './pages/Admin';
import MyBookings from './pages/MyBookings'; // <-- NEW IMPORT

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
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