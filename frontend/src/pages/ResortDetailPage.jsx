import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { getHotel, getAvailableRooms, createBooking } from '../api/client';
import './ResortDetailPage.css';

// ── Mock data for resort features (could be moved to backend later) ──
const RESORT_FEATURES = {
  amenities: [
    { icon: '📶', name: 'Free Wi-Fi', desc: 'High-speed internet throughout the property' },
    { icon: '🅿️', name: 'Free Parking', desc: 'Secure valet & self-parking for 200+ cars' },
    { icon: '🛎️', name: '24/7 Room Service', desc: 'In-room dining anytime day or night' },
    { icon: '👕', name: 'Laundry Service', desc: 'Same-day dry cleaning & laundry' },
    { icon: '🏊', name: 'Swimming Pool', desc: 'Infinity pool with poolside bar' },
    { icon: '💆', name: 'Spa & Wellness', desc: 'Ayurvedic treatments & yoga sessions' },
    { icon: '🏋️', name: 'Fitness Center', desc: 'State-of-the-art gym equipment' },
    { icon: '👶', name: 'Kids Club', desc: 'Supervised children\'s play area' },
    { icon: '🔒', name: '24/7 Security', desc: 'CCTV surveillance & security personnel' },
    { icon: '🚗', name: 'Airport Transfer', desc: 'Luxury car pickup & drop service' },
    { icon: '💼', name: 'Business Center', desc: 'Meeting rooms & conference facilities' },
    { icon: '🐾', name: 'Pet Friendly', desc: 'Pet-friendly rooms with special amenities' },
  ],
  activities: {
    outdoor: [
      { icon: '🏔️', name: 'Trekking', desc: 'Guided mountain treks with expert naturalists' },
      { icon: '🚴', name: 'Cycling', desc: 'Mountain & road bikes available for rent' },
      { icon: '🚣', name: 'Boating', desc: 'Kayaking & pedal boats on the private lake' },
      { icon: '🧗', name: 'Rock Climbing', desc: 'Artificial wall & natural rock faces' },
      { icon: '🏇', name: 'Horse Riding', desc: 'Scenic trail rides through the countryside' },
      { icon: '🎯', name: 'Archery', desc: 'Professional archery range with coaching' },
    ],
    indoor: [
      { icon: '🎱', name: 'Billiards', desc: 'Professional pool & snooker tables' },
      { icon: '🏓', name: 'Table Tennis', desc: 'Indoor TT tables with equipment provided' },
      { icon: '🎮', name: 'Game Zone', desc: 'PS5, Xbox & retro arcade machines' },
      { icon: '♟️', name: 'Board Games', desc: 'Chess, carrom, monopoly & more' },
      { icon: '🎤', name: 'Karaoke', desc: 'Private karaoke rooms for group fun' },
      { icon: '📚', name: 'Library', desc: 'Curated collection of books & magazines' },
    ],
    water: [
      { icon: '🏊', name: 'Swimming', desc: 'Temperature-controlled infinity pool' },
      { icon: '🌊', name: 'Water Slides', desc: '3 thrilling water slides for all ages' },
      { icon: '🤿', name: 'Snorkelling', desc: 'Guided snorkelling in crystal-clear waters' },
      { icon: '🏄', name: 'Surfing', desc: 'Beginner & advanced surfing lessons' },
    ],
  },
  dining: [
    { name: 'Saffron', type: 'Multi-Cuisine Restaurant', icon: '🍽️', desc: 'Fine dining with Indian, Continental & Asian cuisine. Live kitchen & chef\'s tasting menu.', hours: '7 AM - 11 PM', menu: ['Vegetarian', 'Non-Vegetarian', 'Vegan Options'] },
    { name: 'The Grill House', type: 'Poolside BBQ & Grill', icon: '🥩', desc: 'Evening BBQ with fresh seafood, premium meats & live music under the stars.', hours: '6 PM - Midnight', menu: ['Grilled Specialties', 'Seafood', 'Premium Cuts'] },
    { name: 'Spice Garden', type: 'Traditional Indian', icon: '🌿', desc: 'Authentic regional Indian dishes cooked with organic spices from our garden.', hours: '12 PM - 3 PM, 7 PM - 10:30 PM', menu: ['Vegetarian Thali', 'Royal Non-Veg Thali', 'Buffet'] },
    { name: 'Sunset Lounge', type: 'Rooftop Bar & Cafe', icon: '🍸', desc: 'Craft cocktails, mocktails & light bites with panoramic sunset views.', hours: '4 PM - 1 AM', menu: ['Cocktails', 'Mocktails', 'Tapas'] },
  ],
  nearbyAttractions: [
    { name: 'Heritage Fort', distance: '3 km', icon: '🏰', desc: '15th-century hill fort with panoramic views' },
    { name: 'Crystal Waterfalls', distance: '8 km', icon: '💧', desc: 'Seasonal waterfall with natural swimming pools' },
    { name: 'Wildlife Sanctuary', distance: '15 km', icon: '🦁', desc: 'Home to rare species & bird watching trails' },
    { name: 'Spice Plantation', distance: '5 km', icon: '🌶️', desc: 'Guided tours of organic spice gardens' },
    { name: 'Local Artisan Market', distance: '2 km', icon: '🎨', desc: 'Handicrafts, textiles & local souvenirs' },
    { name: 'Sunset Viewpoint', distance: '1 km', icon: '🌅', desc: 'Breathtaking sunset vista point' },
  ],
  reviews: [
    { name: 'Sarah & James', rating: 5, text: 'Absolutely magical! The infinity pool at sunset was the highlight of our honeymoon. The staff went above and beyond.', date: 'March 2026' },
    { name: 'Rajiv M.', rating: 5, text: 'Best family resort experience. The kids club kept our children entertained while we enjoyed the spa. Food was exceptional!', date: 'February 2026' },
    { name: 'Emily Chen', rating: 4, text: 'Stunning property with world-class amenities. The trekking guide was incredibly knowledgeable. Only wish the WiFi was faster.', date: 'January 2026' },
    { name: 'The Gupta Family', rating: 5, text: 'Third visit and it keeps getting better. The evening campfire with live music is an experience we look forward to every time.', date: 'December 2025' },
  ],
  specialOffers: [
    { title: 'Honeymoon Bliss', badge: '🔥 Popular', desc: 'Candlelit dinner, couples spa, rose petal turndown & complimentary champagne.', discount: '15% OFF' },
    { title: 'Family Fun Pack', badge: '👨‍👩‍👧‍👦', desc: 'Kids stay & eat free! Includes adventure activities & kids club access.', discount: '20% OFF' },
    { title: 'Early Bird', badge: '⏰', desc: 'Book 30 days in advance and enjoy exclusive early booking rates.', discount: '25% OFF' },
  ],
};

function StarRating({ rating }) {
  return (
    <span className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rating ? 'star filled' : 'star'}>★</span>
      ))}
    </span>
  );
}

function SectionTitle({ icon, title, subtitle }) {
  return (
    <div className="section-header" data-aos="fade-up">
      <span className="section-icon">{icon}</span>
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
}

export default function ResortDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || today);
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(Number(searchParams.get('guests')) || 2);

  // Booking modal
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Gallery lightbox
  const [lightboxImg, setLightboxImg] = useState(null);

  // Active tab
  const [activeTab, setActiveTab] = useState('rooms');

  const roomsRef = useRef(null);
  const bookingRef = useRef(null);

  useEffect(() => {
    getHotel(id)
      .then(setHotel)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!checkIn || !checkOut) return;
    getAvailableRooms(id, { checkIn, checkOut, guests })
      .then(setRooms)
      .catch(() => setRooms([]));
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

  const scrollToRooms = () => {
    roomsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToBooking = () => {
    bookingRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) return <div className="resort-loading"><div className="spinner" /><p>Loading resort details...</p></div>;
  if (!hotel) return <div className="resort-loading"><p>Resort not found</p></div>;

  const nights = checkIn && checkOut
    ? Math.max(0, (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))
    : 0;

  const avgRating = RESORT_FEATURES.reviews.reduce((a, r) => a + r.rating, 0) / RESORT_FEATURES.reviews.length;

  // Gallery images (use hotel image + unsplash resort images)
  const galleryImages = [
    hotel.image_url,
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
    'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
  ];

  return (
    <div className="resort-page">
      {/* ── HERO SECTION ── */}
      <section className="resort-hero">
        <div className="hero-overlay" />
        <img src={hotel.image_url || galleryImages[1]} alt={hotel.name} className="hero-bg" />
        <div className="hero-content">
          <div className="hero-badge">⭐ {hotel.rating} • Luxury Resort</div>
          <h1>{hotel.name}</h1>
          <p className="hero-location">📍 {hotel.address || hotel.city}</p>
          <p className="hero-tagline">{hotel.description?.substring(0, 120)}...</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={scrollToBooking}>Book Now</button>
            <button className="btn-outline" onClick={scrollToRooms}>Explore Rooms</button>
          </div>
        </div>
        <div className="hero-stats">
          <div className="stat"><span className="stat-value">{RESORT_FEATURES.reviews.length}+</span><span className="stat-label">Reviews</span></div>
          <div className="stat"><span className="stat-value">{avgRating.toFixed(1)}</span><span className="stat-label">Rating</span></div>
          <div className="stat"><span className="stat-value">150+</span><span className="stat-label">Rooms</span></div>
          <div className="stat"><span className="stat-value">12</span><span className="stat-label">Amenities</span></div>
        </div>
      </section>

      {/* ── OVERVIEW ── */}
      <section className="resort-overview">
        <div className="container">
          <SectionTitle icon="🏨" title="Welcome to Paradise" subtitle="Experience luxury redefined at one of India's finest resorts" />
          <p className="overview-text">{hotel.description} Nestled amidst lush greenery and breathtaking landscapes, our resort offers an unparalleled blend of luxury, comfort, and natural beauty. Whether you're seeking a romantic getaway, a family vacation, or a corporate retreat, we promise an unforgettable experience.</p>
          <div className="quick-info">
            <div className="qi-item"><span>📍</span> {hotel.address || hotel.city}</div>
            <div className="qi-item"><span>⏰</span> Check-in: 2 PM | Check-out: 11 AM</div>
            <div className="qi-item"><span>🌐</span> <a href="#">{hotel.name.toLowerCase().replace(/\s+/g, '')}.com</a></div>
            <div className="qi-item"><span>📞</span> +91 98765 43210</div>
          </div>
        </div>
      </section>

      {/* ── COUPLE-FRIENDLY ── */}
      <section className="resort-couple-friendly">
        <div className="container">
          <div className="couple-friendly-card">
            <div className="couple-icon">💑</div>
            <div className="couple-content">
              <SectionTitle icon="💝" title="Couple-Friendly Stay" subtitle="Safe, private & welcoming for all couples" />
              <div className="couple-text">
                <p>Our hotel welcomes <strong>couple-friendly bookings</strong> for <strong>unmarried and married couples aged 18 years and above</strong>. We believe in providing a safe, secure, and privacy-focused stay for all our guests.</p>
                <div className="couple-highlights">
                  <div className="couple-hl">
                    <span>🛡️</span>
                    <div><strong>Safe & Secure</strong><p>24/7 security, CCTV surveillance, and discreet check-in process</p></div>
                  </div>
                  <div className="couple-hl">
                    <span>🪪</span>
                    <div><strong>Valid ID Required</strong><p>Present any government-issued photo ID — Aadhaar Card, Passport, Driving Licence, or Voter ID</p></div>
                  </div>
                  <div className="couple-hl">
                    <span>🔒</span>
                    <div><strong>Privacy Focused</strong><p>Respectful environment with complete privacy and zero-judgment policy</p></div>
                  </div>
                  <div className="couple-hl">
                    <span>🎂</span>
                    <div><strong>18+ Welcome</strong><p>Both partners must be 18 years or above with valid age proof</p></div>
                  </div>
                  <div className="couple-hl">
                    <span>📞</span>
                    <div><strong>24/7 Assistance</strong><p>Round-the-clock front desk and room service for a hassle-free experience</p></div>
                  </div>
                  <div className="couple-hl">
                    <span>😊</span>
                    <div><strong>Respectful Environment</strong><p>Judgment-free, welcoming staff dedicated to making your stay comfortable</p></div>
                  </div>
                </div>
                <p className="couple-footer-text">Book your stay with confidence and enjoy a <strong>peaceful, hassle-free experience</strong> with your partner. We're committed to making your time together special and memorable.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── AMENITIES GRID ── */}
      <section className="resort-amenities">
        <div className="container">
          <SectionTitle icon="✨" title="Premium Amenities" subtitle="Everything you need for a perfect stay" />
          <div className="amenities-grid">
            {RESORT_FEATURES.amenities.map((a, i) => (
              <div key={i} className="amenity-card">
                <span className="amenity-icon">{a.icon}</span>
                <h4>{a.name}</h4>
                <p>{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── POOL & WATER FACILITIES ── */}
      <section className="resort-water">
        <div className="container">
          <SectionTitle icon="🌊" title="Water & Pool Facilities" subtitle="Dive into luxury with our world-class water amenities" />
          <div className="water-showcase">
            <div className="water-image">
              <img src="https://images.unsplash.com/photo-1572331165267-854da2b10ccc?w=800" alt="Infinity Pool" />
              <div className="water-overlay"><span>Infinity Pool</span></div>
            </div>
            <div className="water-details">
              <div className="water-feature"><span>🏊</span><div><strong>Infinity Pool</strong><p>Temperature-controlled with panoramic valley views</p></div></div>
              <div className="water-feature"><span>👶</span><div><strong>Kids' Splash Pool</strong><p>Safe, shallow pool with fun water toys</p></div></div>
              <div className="water-feature"><span>🧖</span><div><strong>Jacuzzi & Hot Tub</strong><p>Outdoor heated jacuzzi for ultimate relaxation</p></div></div>
              <div className="water-feature"><span>🍹</span><div><strong>Poolside Bar</strong><p>Refreshing cocktails & snacks served poolside</p></div></div>
              <div className="water-feature"><span>🌊</span><div><strong>Water Slides</strong><p>3 thrilling slides for adventure lovers</p></div></div>
              <div className="water-feature"><span>☀️</span><div><strong>Sun Deck</strong><p>Comfortable loungers with umbrella shade</p></div></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ACTIVITIES ── */}
      <section className="resort-activities">
        <div className="container">
          <SectionTitle icon="🎯" title="Activities & Adventures" subtitle="From thrilling outdoor sports to relaxing indoor games" />

          <div className="activities-tabs">
            <button className={activeTab === 'outdoor' ? 'active' : ''} onClick={() => setActiveTab('outdoor')}>🏔️ Outdoor</button>
            <button className={activeTab === 'indoor' ? 'active' : ''} onClick={() => setActiveTab('indoor')}>🎮 Indoor</button>
            <button className={activeTab === 'water' ? 'active' : ''} onClick={() => setActiveTab('water')}>🌊 Water Sports</button>
            <button className={activeTab === 'kids' ? 'active' : ''} onClick={() => setActiveTab('kids')}>👶 Kids Zone</button>
          </div>

          <div className="activities-grid">
            {activeTab === 'outdoor' && RESORT_FEATURES.activities.outdoor.map((a, i) => (
              <div key={i} className="activity-card"><span>{a.icon}</span><h4>{a.name}</h4><p>{a.desc}</p></div>
            ))}
            {activeTab === 'indoor' && RESORT_FEATURES.activities.indoor.map((a, i) => (
              <div key={i} className="activity-card"><span>{a.icon}</span><h4>{a.name}</h4><p>{a.desc}</p></div>
            ))}
            {activeTab === 'water' && RESORT_FEATURES.activities.water.map((a, i) => (
              <div key={i} className="activity-card"><span>{a.icon}</span><h4>{a.name}</h4><p>{a.desc}</p></div>
            ))}
            {activeTab === 'kids' && (
              <>
                <div className="activity-card"><span>🎠</span><h4>Children's Play Area</h4><p>Safe, supervised playground with swings, slides & climbing frames</p></div>
                <div className="activity-card"><span>🎨</span><h4>Art & Craft Corner</h4><p>Creative workshops with painting, pottery & origami</p></div>
                <div className="activity-card"><span>🎪</span><h4>Magic Shows</h4><p>Weekly magic & puppet shows for kids</p></div>
                <div className="activity-card"><span>🧩</span><h4>LEGO & Building Zone</h4><p>Dedicated space with LEGO, blocks & construction toys</p></div>
                <div className="activity-card"><span>📖</span><h4>Story Time</h4><p>Bedtime storytelling sessions with our activity coordinators</p></div>
                <div className="activity-card"><span>🍪</span><h4>Junior Chef</h4><p>Fun cooking & baking classes for little chefs</p></div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── EVENING CAMPFIRE & BBQ ── */}
      <section className="resort-campfire">
        <div className="container">
          <div className="campfire-content">
            <div className="campfire-text">
              <SectionTitle icon="🔥" title="Evening Campfire & BBQ" subtitle="Unforgettable nights under the stars" />
              <p>As the sun sets, gather around our magnificent campfire for an evening of warmth, music, and culinary delights. Our chefs prepare a live BBQ feast with premium meats, fresh seafood, and vegetarian specialties — all grilled to perfection over open flames.</p>
              <ul className="campfire-features">
                <li>🎸 <span><strong>Live Acoustic Music</strong> — Talented local musicians perform every evening</span></li>
                <li>🥩 <span><strong>BBQ Extravaganza</strong> — Unlimited grilled specialties buffet</span></li>
                <li>🍷 <span><strong>Premium Bar</strong> — Curated wines, craft beers & signature cocktails</span></li>
                <li>🔥 <span><strong>Marshmallow Roasting</strong> — Fun for kids and adults alike</span></li>
                <li>💃 <span><strong>Cultural Performances</strong> — Folk dance & music on weekends</span></li>
              </ul>
            </div>
            <div className="campfire-image">
              <img src="https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=600" alt="Campfire BBQ" />
            </div>
          </div>
        </div>
      </section>

      {/* ── DINING ── */}
      <section className="resort-dining" id="dining">
        <div className="container">
          <SectionTitle icon="🍴" title="Food & Dining" subtitle="A culinary journey through world-class restaurants" />
          <div className="dining-grid">
            {RESORT_FEATURES.dining.map((d, i) => (
              <div key={i} className="dining-card">
                <div className="dining-icon">{d.icon}</div>
                <h3>{d.name}</h3>
                <span className="dining-type">{d.type}</span>
                <p>{d.desc}</p>
                <div className="dining-meta">
                  <span>🕐 {d.hours}</span>
                </div>
                <div className="dining-menu">
                  {d.menu.map((m, j) => <span key={j} className="menu-tag">{m}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROOMS ── */}
      <section className="resort-rooms" ref={roomsRef}>
        <div className="container">
          <SectionTitle icon="🛏️" title="Luxurious Rooms & Suites" subtitle="Find your perfect stay" />

          <div className="rooms-search-bar">
            <div className="rs-field">
              <label>Check-in</label>
              <input type="date" value={checkIn} min={today} onChange={(e) => setCheckIn(e.target.value)} />
            </div>
            <div className="rs-field">
              <label>Check-out</label>
              <input type="date" value={checkOut} min={checkIn || today} onChange={(e) => setCheckOut(e.target.value)} />
            </div>
            <div className="rs-field">
              <label>Guests</label>
              <input type="number" min="1" max="10" value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
            </div>
          </div>

          {!checkIn || !checkOut ? (
            <p className="rooms-prompt">Select dates to view available rooms & pricing</p>
          ) : rooms.length === 0 ? (
            <p className="rooms-prompt">No rooms available for selected dates. Try different dates.</p>
          ) : (
            <div className="rooms-grid">
              {rooms.map((room) => (
                <div key={room.id} className="room-card-luxury">
                  <div className="room-type-header">
                    <span className="room-type-icon">{room.room_type === 'SINGLE' ? '🛏️' : room.room_type === 'DOUBLE' ? '🛏️🛏️' : room.room_type === 'DELUXE' ? '👑' : '💎'}</span>
                    <div>
                      <h3>{room.room_type} Room</h3>
                      <p>Up to {room.max_guests} guests • {room.available_rooms} available</p>
                    </div>
                  </div>
                  <div className="room-features-mini">
                    <span>🛜 Free WiFi</span><span>📺 Smart TV</span><span>🍵 Tea/Coffee</span><span>🛁 En-suite</span>
                  </div>
                  <div className="room-pricing">
                    <span className="room-price-night">₹{room.price_per_night.toLocaleString('en-IN')}<small>/night</small></span>
                    {nights > 0 && <span className="room-total">Total: ₹{(room.price_per_night * nights).toLocaleString('en-IN')}</span>}
                  </div>
                  <button className="btn-book-luxury" onClick={() => handleBookNow(room)}>Reserve Now</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── SPECIAL OFFERS ── */}
      <section className="resort-offers">
        <div className="container">
          <SectionTitle icon="🎁" title="Special Offers" subtitle="Exclusive deals for your dream vacation" />
          <div className="offers-grid">
            {RESORT_FEATURES.specialOffers.map((offer, i) => (
              <div key={i} className="offer-card">
                <div className="offer-badge">{offer.badge}</div>
                <h3>{offer.title}</h3>
                <p>{offer.desc}</p>
                <span className="offer-discount">{offer.discount}</span>
                <button className="btn-offer" onClick={scrollToBooking}>Book This Offer</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── IMAGE GALLERY ── */}
      <section className="resort-gallery">
        <div className="container">
          <SectionTitle icon="📸" title="Photo Gallery" subtitle="Glimpses of your dream destination" />
          <div className="gallery-grid">
            {galleryImages.map((img, i) => (
              <div key={i} className="gallery-item" onClick={() => setLightboxImg(img)}>
                <img src={img} alt={`Gallery ${i + 1}`} loading="lazy" />
                <div className="gallery-zoom">🔍</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEARBY ATTRACTIONS ── */}
      <section className="resort-nearby">
        <div className="container">
          <SectionTitle icon="🗺️" title="Nearby Attractions" subtitle="Explore wonders around the resort" />
          <div className="nearby-grid">
            {RESORT_FEATURES.nearbyAttractions.map((att, i) => (
              <div key={i} className="nearby-card">
                <span className="nearby-icon">{att.icon}</span>
                <div>
                  <h4>{att.name}</h4>
                  <span className="nearby-distance">📍 {att.distance}</span>
                  <p>{att.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REVIEWS ── */}
      <section className="resort-reviews">
        <div className="container">
          <SectionTitle icon="💬" title="Guest Reviews" subtitle={`${RESORT_FEATURES.reviews.length}+ happy guests • ${avgRating.toFixed(1)} avg rating`} />
          <div className="reviews-grid">
            {RESORT_FEATURES.reviews.map((r, i) => (
              <div key={i} className="review-card">
                <div className="review-header">
                  <div className="review-avatar">👤</div>
                  <div>
                    <h4>{r.name}</h4>
                    <StarRating rating={r.rating} />
                  </div>
                  <span className="review-date">{r.date}</span>
                </div>
                <p>"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GOOGLE MAPS ── */}
      <section className="resort-map">
        <div className="container">
          <SectionTitle icon="📍" title="Find Us" subtitle="Easily accessible by road, rail & air" />
          <div className="map-container">
            <iframe
              title="Resort Location"
              src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(hotel.name + ' ' + hotel.city + ' India')}&zoom=14`}
              width="100%"
              height="400"
              style={{ border: 0, borderRadius: '12px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="contact-info">
            <div className="contact-card"><span>📍</span><div><strong>Address</strong><p>{hotel.address || 'Resort Road, ' + hotel.city}</p></div></div>
            <div className="contact-card"><span>📞</span><div><strong>Phone</strong><p>+91 98765 43210 | +91 98765 43211</p></div></div>
            <div className="contact-card"><span>📧</span><div><strong>Email</strong><p>reservations@{hotel.name.toLowerCase().replace(/\s+/g, '')}.com</p></div></div>
            <div className="contact-card"><span>🕐</span><div><strong>Front Desk</strong><p>24/7 Available</p></div></div>
          </div>
        </div>
      </section>

      {/* ── BOOKING SECTION ── */}
      <section className="resort-booking" ref={bookingRef} id="booking">
        <div className="container">
          <div className="booking-cta">
            <h2>Ready for an Unforgettable Stay?</h2>
            <p>Book now and get instant confirmation. Best rates guaranteed!</p>
            <button className="btn-cta-large" onClick={scrollToRooms}>Check Availability & Book →</button>
            <div className="booking-contact">
              <p>Or call us directly: <strong>+91 98765 43210</strong></p>
              <p>Email: <strong>reservations@{hotel.name.toLowerCase().replace(/\s+/g, '')}.com</strong></p>
            </div>
          </div>
        </div>
      </section>

      {/* ── LIGHTBOX ── */}
      {lightboxImg && (
        <div className="lightbox" onClick={() => setLightboxImg(null)}>
          <span className="lightbox-close">✕</span>
          <img src={lightboxImg} alt="Gallery" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      {/* ── BOOKING MODAL ── */}
      {selectedRoom && (
        <div className="booking-modal-overlay" onClick={() => setSelectedRoom(null)}>
          <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Complete Your Reservation</h3>
            <div className="modal-summary">
              <p><strong>{hotel.name}</strong></p>
              <p>{selectedRoom.room_type} Room • {nights} night{nights > 1 ? 's' : ''} • {guests} guest{guests !== 1 ? 's' : ''}</p>
              <p className="modal-dates">{checkIn} → {checkOut}</p>
              <p className="modal-total">Total: ₹{(selectedRoom.price_per_night * nights).toLocaleString('en-IN')}</p>
            </div>
            {bookingError && <div className="modal-error">{bookingError}</div>}
            <form onSubmit={handleSubmitBooking}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" required value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Enter your full name" />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" required value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} placeholder="Enter your email" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setSelectedRoom(null)}>Cancel</button>
                <button type="submit" className="btn-confirm" disabled={submitting}>{submitting ? 'Reserving...' : 'Confirm Reservation'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
