import { useState } from 'react';

export default function SearchBar({ initialValues = {}, onSearch }) {
  const today = new Date().toISOString().split('T')[0];
  const [city, setCity] = useState(initialValues.city || '');
  const [checkIn, setCheckIn] = useState(initialValues.checkIn || today);
  const [checkOut, setCheckOut] = useState(initialValues.checkOut || '');
  const [guests, setGuests] = useState(initialValues.guests || 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ city, checkIn, checkOut, guests: Number(guests) });
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-field">
        <label>City</label>
        <input
          type="text"
          placeholder="e.g. Mumbai, Goa"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </div>
      <div className="search-field">
        <label>Check-in</label>
        <input
          type="date"
          value={checkIn}
          min={today}
          onChange={(e) => setCheckIn(e.target.value)}
        />
      </div>
      <div className="search-field">
        <label>Check-out</label>
        <input
          type="date"
          value={checkOut}
          min={checkIn || today}
          onChange={(e) => setCheckOut(e.target.value)}
        />
      </div>
      <div className="search-field">
        <label>Guests</label>
        <input
          type="number"
          min="1"
          max="10"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />
      </div>
      <button type="submit" className="search-btn">Search</button>
    </form>
  );
}
