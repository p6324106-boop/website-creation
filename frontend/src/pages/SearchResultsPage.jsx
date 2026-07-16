import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import HotelCard from '../components/HotelCard';
import { searchHotels } from '../api/client';

export default function SearchResultsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  const city = searchParams.get('city') || '';
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const guests = searchParams.get('guests') || '1';

  useEffect(() => {
    setLoading(true);
    searchHotels({ city, name: '' })
      .then(setHotels)
      .catch(() => setHotels([]))
      .finally(() => setLoading(false));
  }, [city]);

  const handleSearch = ({ city: newCity, checkIn, checkOut, guests }) => {
    const params = new URLSearchParams();
    if (newCity) params.append('city', newCity);
    if (checkIn) params.append('checkIn', checkIn);
    if (checkOut) params.append('checkOut', checkOut);
    if (guests) params.append('guests', guests);
    navigate(`/search?${params}`);
  };

  return (
    <div>
      <SearchBar
        initialValues={{ city, checkIn, checkOut, guests }}
        onSearch={handleSearch}
      />

      {city && checkIn && checkOut && (
        <p style={{ color: '#718096', marginBottom: '16px' }}>
          🔍 {guests} guest{guests !== '1' ? 's' : ''} • {checkIn} → {checkOut}
          {city && ` • ${city}`}
        </p>
      )}

      {loading ? (
        <div className="loading">Searching hotels...</div>
      ) : hotels.length === 0 ? (
        <div className="no-results">
          <h3>No hotels found</h3>
          <p>Try a different city or adjust your search.</p>
        </div>
      ) : (
        <div className="hotel-list">
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      )}
    </div>
  );
}
