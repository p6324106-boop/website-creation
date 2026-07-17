import { Link } from 'react-router-dom';

export default function HotelCard({ hotel }) {
  const minPrice = hotel.rooms?.length
    ? Math.min(...hotel.rooms.map((r) => r.price_per_night))
    : null;

  return (
    <Link to={`/resort/${hotel.id}`} className="hotel-card">
      {hotel.image_url ? (
        <img src={hotel.image_url} alt={hotel.name} className="hotel-card-img" />
      ) : (
        <div className="hotel-card-img">No Image Available</div>
      )}
      <div className="hotel-card-body">
        <h3>{hotel.name}</h3>
        <p className="hotel-city">📍 {hotel.city}</p>
        <p className="hotel-rating">⭐ {hotel.rating?.toFixed(1) || 'N/A'}</p>
        {minPrice && (
          <p className="hotel-price">From ₹{minPrice.toLocaleString('en-IN')} / night</p>
        )}
      </div>
    </Link>
  );
}
