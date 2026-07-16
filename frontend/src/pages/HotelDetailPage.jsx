import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { getHotel, getAvailableRooms, createBooking } from '../api/client';

export default function HotelDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = new Date().toISOString().split('T')[0];
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || today);
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 1);

  // Booking modal state
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch hotel
  useEffect(() => {
    getHotel(id)
      .then(setHotel)
      .catch(() => setError('Hotel not found'))
      .finally(() => setLoading(false));
  }, [id]);

  // Fetch available rooms when dates change
  useEffect(() => {
    if (!checkIn || !checkOut) return;
    setLoading(true);
    getAvailableRooms(id, { checkIn, checkOut, guests })
      .then(setRooms)
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, [id, checkIn, checkOut, guests]);

  const handleBookNow = (room) => {
    setSelectedRoom(room);
    setGuestName('');
    setGuestEmail('');
    setBookingError('');
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    setBookingError('');
    setSubmitting(true);
    try {
      const booking = await createBooking({
        room_id: selectedRoom.id,
        guest_name: guestName,
        guest_email: guestEmail,
        check_in: checkIn,
        check_out: checkOut,
        guests,
      });
      setSelectedRoom(null);
      navigate(`/confirmation/${booking.id}`);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !hotel) return <div className="loading">Loading hotel...</div>;
  if (error) return <div className="no-results">{error}</div>;
  if (!hotel) return null;

  const nights = checkIn && checkOut
    ? Math.max(0, (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="hotel-detail">
      <div className="hotel-detail-header">
        {hotel.image_url && (
          <img src={hotel.image_url} alt={hotel.name} />
        )}
        <h1>{hotel.name}</h1>
        <p className="hotel-city">📍 {hotel.address || hotel.city}</p>
        <p className="hotel-rating">⭐ {hotel.rating?.toFixed(1)}</p>
        {hotel.description && <p className="desc">{hotel.description}</p>}
      </div>

      {/* Date & Guests Selector */}
      <div className="search-bar">
        <div className="search-field">
          <label>Check-in</label>
          <input type="date" value={checkIn} min={today} onChange={(e) => setCheckIn(e.target.value)} />
        </div>
        <div className="search-field">
          <label>Check-out</label>
          <input type="date" value={checkOut} min={checkIn || today} onChange={(e) => setCheckOut(e.target.value)} />
        </div>
        <div className="search-field">
          <label>Guests</label>
          <input type="number" min="1" max="10" value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
        </div>
      </div>

      {/* Rooms */}
      <div className="rooms-section">
        <h2>Available Rooms</h2>
        {(!checkIn || !checkOut) ? (
          <p style={{ color: '#718096' }}>Select check-in and check-out dates to see availability.</p>
        ) : loading ? (
          <div className="loading">Checking availability...</div>
        ) : rooms.length === 0 ? (
          <div className="no-results">No rooms available for the selected dates and guests.</div>
        ) : (
          <div className="room-list">
            {rooms.map((room) => (
              <div key={room.id} className="room-card">
                <h4>{room.room_type} Room</h4>
                <p className="room-info">
                  Up to {room.max_guests} guest{room.max_guests > 1 ? 's' : ''}
                </p>
                <p className="room-price">
                  ₹{room.price_per_night.toLocaleString('en-IN')}
                  <span> / night</span>
                </p>
                {nights > 0 && (
                  <p className="room-info">
                    Total: ₹{(room.price_per_night * nights).toLocaleString('en-IN')} for {nights} night{nights > 1 ? 's' : ''}
                  </p>
                )}
                <p className={`room-availability ${room.available_rooms <= 2 ? 'unavailable' : ''}`}>
                  {room.available_rooms} room{room.available_rooms !== 1 ? 's' : ''} left
                </p>
                <button className="book-btn" onClick={() => handleBookNow(room)}>
                  Book Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedRoom && (
        <div className="booking-form-overlay" onClick={() => setSelectedRoom(null)}>
          <div className="booking-form" onClick={(e) => e.stopPropagation()}>
            <h3>Complete Your Booking</h3>
            <div className="summary">
              <p><strong>{hotel.name}</strong></p>
              <p>{selectedRoom.room_type} Room • {nights} night{nights > 1 ? 's' : ''}</p>
              <p>{checkIn} → {checkOut} • {guests} guest{guests !== 1 ? 's' : ''}</p>
              <p><strong>Total: ₹{(selectedRoom.price_per_night * nights).toLocaleString('en-IN')}</strong></p>
            </div>

            {bookingError && <div className="error-msg">{bookingError}</div>}

            <form onSubmit={handleSubmitBooking}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Enter your email"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setSelectedRoom(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-confirm" disabled={submitting}>
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
