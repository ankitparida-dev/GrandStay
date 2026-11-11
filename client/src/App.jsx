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
import EventDetails from './pages/EventDetails'; // <-- NEW IMPORT

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          
          {/* NEW ROUTE */}
          <Route path="/my-bookings" element={<MyBookings />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;