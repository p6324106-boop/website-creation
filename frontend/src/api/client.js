const API_BASE = '/api';

function getAuthHeaders() {
  const token = localStorage.getItem('hotel_booking_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function searchHotels({ city, name } = {}) {
  const params = new URLSearchParams();
  if (city) params.append('city', city);
  if (name) params.append('name', name);
  const res = await fetch(`${API_BASE}/hotels?${params}`);
  if (!res.ok) throw new Error('Failed to fetch hotels');
  return res.json();
}

export async function getHotel(hotelId) {
  const res = await fetch(`${API_BASE}/hotels/${hotelId}`);
  if (!res.ok) throw new Error('Hotel not found');
  return res.json();
}

export async function getAvailableRooms(hotelId, { checkIn, checkOut, guests } = {}) {
  const params = new URLSearchParams({ check_in: checkIn, check_out: checkOut, guests });
  const res = await fetch(`${API_BASE}/hotels/${hotelId}/rooms?${params}`);
  if (!res.ok) throw new Error('Failed to fetch rooms');
  return res.json();
}

export async function createBooking(bookingData) {
  const token = localStorage.getItem('hotel_booking_token');
  const endpoint = token ? `${API_BASE}/bookings/auth` : `${API_BASE}/bookings`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(bookingData),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Booking failed');
  }
  return res.json();
}

export async function getBooking(bookingId) {
  const res = await fetch(`${API_BASE}/bookings/${bookingId}`);
  if (!res.ok) throw new Error('Booking not found');
  return res.json();
}

export async function getMyBookings() {
  const res = await fetch(`${API_BASE}/bookings/my`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('Failed to fetch your bookings');
  return res.json();
}
