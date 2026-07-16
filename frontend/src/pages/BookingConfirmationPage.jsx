import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBooking } from '../api/client';

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBooking(bookingId)
      .then(setBooking)
      .catch(() => setBooking(null))
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <div className="loading">Loading booking...</div>;
  if (!booking) return <div className="no-results">Booking not found.</div>;

  return (
    <div className="confirmation">
      <div className="icon">✅</div>
      <h1>Booking Confirmed!</h1>
      <p>Your reservation has been successfully created.</p>

      <div className="confirmation-details">
        <div className="row">
          <span className="label">Booking ID</span>
          <span className="value">#{booking.id}</span>
        </div>
        <div className="row">
          <span className="label">Guest Name</span>
          <span className="value">{booking.guest_name}</span>
        </div>
        <div className="row">
          <span className="label">Email</span>
          <span className="value">{booking.guest_email}</span>
        </div>
        <div className="row">
          <span className="label">Check-in</span>
          <span className="value">{booking.check_in}</span>
        </div>
        <div className="row">
          <span className="label">Check-out</span>
          <span className="value">{booking.check_out}</span>
        </div>
        <div className="row">
          <span className="label">Guests</span>
          <span className="value">{booking.guests}</span>
        </div>
        <div className="row">
          <span className="label">Total Price</span>
          <span className="value">₹{booking.total_price.toLocaleString('en-IN')}</span>
        </div>
        <div className="row">
          <span className="label">Booked On</span>
          <span className="value">{new Date(booking.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
        </div>
      </div>

      <Link to="/" className="btn-home">Back to Home</Link>
    </div>
  );
}
