-- Seed: hotels
INSERT INTO hotels (name, description, city, address, rating, image_url) VALUES
('The Grand Palace', 'A luxurious 5-star hotel in the heart of the city.', 'Mumbai', '123 Marine Drive, Mumbai 400001', 4.8, 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600'),
('Ocean Breeze Resort', 'Beachfront resort with beautiful ocean views.', 'Goa', 'Calangute Beach Road, Goa 403516', 4.5, 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600'),
('Mountain View Inn', 'Cozy mountain retreat with panoramic views.', 'Shimla', 'Mall Road, Shimla 171001', 4.3, 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600'),
('Royal Heritage Haveli', 'Royal Rajasthani hospitality in a restored heritage property.', 'Jaipur', 'MI Road, Jaipur 302001', 4.6, 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600'),
('Cyber Hub Suites', 'Modern business hotel in the IT corridor.', 'Bangalore', 'Outer Ring Road, Bangalore 560103', 4.2, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600'),
('Backwaters Retreat', 'Traditional Kerala houseboat experience.', 'Alleppey', 'Punnamada Lake, Alleppey 688001', 4.7, 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600');

-- Seed: rooms (4 types per hotel)
INSERT INTO rooms (hotel_id, room_type, price_per_night, max_guests, total_rooms) VALUES
(1, 'SINGLE', 1500, 1, 10), (1, 'DOUBLE', 2500, 2, 15), (1, 'DELUXE', 4500, 3, 8), (1, 'SUITE', 8000, 4, 5),
(2, 'SINGLE', 1200, 1, 8), (2, 'DOUBLE', 2000, 2, 12), (2, 'DELUXE', 3500, 3, 6), (2, 'SUITE', 6000, 4, 3),
(3, 'SINGLE', 800, 1, 6), (3, 'DOUBLE', 1400, 2, 8), (3, 'DELUXE', 2500, 3, 4), (3, 'SUITE', 4000, 4, 2),
(4, 'SINGLE', 1000, 1, 5), (4, 'DOUBLE', 1800, 2, 10), (4, 'DELUXE', 3000, 3, 5), (4, 'SUITE', 5000, 4, 3),
(5, 'SINGLE', 2000, 1, 12), (5, 'DOUBLE', 3500, 2, 10), (5, 'DELUXE', 5500, 3, 6), (5, 'SUITE', 9000, 4, 4),
(6, 'SINGLE', 3000, 1, 4), (6, 'DOUBLE', 5000, 2, 6), (6, 'DELUXE', 7500, 3, 3), (6, 'SUITE', 12000, 4, 2);

-- Seed: sample bookings
INSERT INTO bookings (room_id, guest_name, guest_email, check_in, check_out, guests, total_price) VALUES
(2, 'Rahul Sharma', 'rahul@example.com', CURRENT_DATE + 5, CURRENT_DATE + 8, 2, 7500),
(6, 'Priya Patel', 'priya@example.com', CURRENT_DATE + 10, CURRENT_DATE + 12, 2, 4000);
