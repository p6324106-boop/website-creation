import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const API_BASE = '/api';

export default function MyBookingsPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    fetch(`${API_BASE}/bookings/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch bookings');
        return res.json();
      })
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, navigate]);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) return <div className="loading">Loading your bookings...</div>;
  if (error) return <div className="no-results">{error}</div>;

  return (
    <div className="my-bookings">
      <h2 className="page-title">My Bookings</h2>
      <p className="welcome-text">
        Welcome, <strong>{user?.username || 'User'}</strong>!
      </p>

      {bookings.length === 0 ? (
        <div className="no-results">
          <p>You have no bookings yet.</p>
          <button className="btn-home" onClick={() => navigate('/')}>
            Browse Hotels
          </button>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div key={booking.id} className="booking-card">
              <div className="booking-header">
                <span className="booking-id">Booking #{booking.id}</span>
                <span className={`booking-status ${booking.status || 'confirmed'}`}>
                  Confirmed
                </span>
              </div>
              <div className="booking-body">
                <div className="booking-row">
                  <span className="label">Guest</span>
                  <span className="value">{booking.guest_name}</span>
                </div>
                <div className="booking-row">
                  <span className="label">Email</span>
                  <span className="value">{booking.guest_email}</span>
                </div>
                <div className="booking-row">
                  <span className="label">Check-in</span>
                  <span className="value">{formatDate(booking.check_in)}</span>
                </div>
                <div className="booking-row">
                  <span className="label">Check-out</span>
                  <span className="value">{formatDate(booking.check_out)}</span>
                </div>
                <div className="booking-row">
                  <span className="label">Guests</span>
                  <span className="value">{booking.guests}</span>
                </div>
                <div className="booking-row total">
                  <span className="label">Total Price</span>
                  <span className="value">
                    ₹{booking.total_price?.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
