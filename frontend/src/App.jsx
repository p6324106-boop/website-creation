import { BrowserRouter, Route, Routes, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import HomePage from './pages/HomePage';
import SearchResultsPage from './pages/SearchResultsPage';
import HotelDetailPage from './pages/HotelDetailPage';
import ResortDetailPage from './pages/ResortDetailPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import LoginPage from './pages/LoginPage';
import MyBookingsPage from './pages/MyBookingsPage';

function NavBar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="app-header">
      <Link to="/" className="app-logo">🏨 HotelBooking</Link>
      <nav className="app-nav">
        {isAuthenticated ? (
          <>
            <Link to="/my-bookings" className="nav-link">My Bookings</Link>
            <span className="nav-user">👤 {user?.username}</span>
            <button onClick={handleLogout} className="nav-btn">Logout</button>
          </>
        ) : (
          <Link to="/login" className="nav-link">Sign In</Link>
        )}
      </nav>
    </header>
  );
}

function AppContent() {
  const location = useLocation();
  const isResortPage = location.pathname.startsWith('/resort/');

  if (isResortPage) {
    return (
      <Routes>
        <Route path="/resort/:id" element={<ResortDetailPage />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      <NavBar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/hotels/:id" element={<HotelDetailPage />} />
          <Route path="/confirmation/:bookingId" element={<BookingConfirmationPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
