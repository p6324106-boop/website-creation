import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import HotelCard from '../components/HotelCard';
import { searchHotels } from '../api/client';

export default function HomePage() {
  const navigate = useNavigate();
  const [featuredHotels, setFeaturedHotels] = useState([]);

  useEffect(() => {
    searchHotels({}).then(setFeaturedHotels).catch(() => {});
  }, []);

  const handleSearch = ({ city, checkIn, checkOut, guests }) => {
    const params = new URLSearchParams();
    if (city) params.append('city', city);
    if (checkIn) params.append('checkIn', checkIn);
    if (checkOut) params.append('checkOut', checkOut);
    if (guests) params.append('guests', guests);
    navigate(`/search?${params}`);
  };

  return (
    <div>
      <div className="hero">
        <h1>Find Your Perfect Stay</h1>
        <p>Search hundreds of hotels across India at the best prices</p>
      </div>
      <SearchBar onSearch={handleSearch} />
      {featuredHotels.length > 0 && (
        <>
          <h2 className="page-title">Featured Hotels</h2>
          <div className="hotel-list">
            {featuredHotels.slice(0, 6).map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
