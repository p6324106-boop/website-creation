"""Seed the database with sample hotels, rooms, and a few bookings."""

import asyncio
from datetime import date, timedelta

from app.database import async_session
from app.models import Booking, Hotel, Room


async def seed():
    async with async_session() as db:
        # ── Hotels ──
        hotels = [
            Hotel(name="The Grand Palace", description="A luxurious 5-star hotel in the heart of the city with stunning views and world-class amenities.", city="Mumbai", address="123 Marine Drive, Mumbai 400001", rating=4.8, image_url="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),
            Hotel(name="Ocean Breeze Resort", description="Beachfront resort offering relaxing stays with beautiful ocean views and premium service.", city="Goa", address="Calangute Beach Road, Goa 403516", rating=4.5, image_url="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),
            Hotel(name="Mountain View Inn", description="Cozy mountain retreat with panoramic views, perfect for nature lovers.", city="Shimla", address="Mall Road, Shimla 171001", rating=4.3, image_url="https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),
            Hotel(name="Royal Heritage Haveli", description="Experience royal Rajasthani hospitality in a restored heritage property.", city="Jaipur", address="MI Road, Jaipur 302001", rating=4.6, image_url="https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),
            Hotel(name="Cyber Hub Suites", description="Modern business hotel in the IT corridor with conference facilities.", city="Bangalore", address="Outer Ring Road, Bangalore 560103", rating=4.2, image_url="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),
            Hotel(name="Backwaters Retreat", description="Traditional Kerala houseboat experience on the serene backwaters.", city="Alleppey", address="Punnamada Lake, Alleppey 688001", rating=4.7, image_url="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),
        ]
        db.add_all(hotels)
        await db.flush()

        # ── Room types per hotel (insert one at a time to avoid enum bulk issue) ──
        room_configs = [
            ("SINGLE", 1500.0, 1, 10),
            ("DOUBLE", 2500.0, 2, 15),
            ("DELUXE", 4500.0, 3, 8),
            ("SUITE", 8000.0, 4, 5),
        ]
        all_rooms = []
        for hotel in hotels:
            for rtype, price, max_g, total in room_configs:
                room = Room(
                    hotel_id=hotel.id,
                    room_type=rtype,  # pass raw string
                    price_per_night=price,
                    max_guests=max_g,
                    total_rooms=total,
                )
                db.add(room)
                await db.flush()
                all_rooms.append(room)

        # ── Sample bookings ──
        today = date.today()
        bookings = [
            Booking(room_id=all_rooms[1].id, guest_name="Rahul Sharma", guest_email="rahul@example.com", check_in=today + timedelta(days=5), check_out=today + timedelta(days=8), guests=2, total_price=7500.0),
            Booking(room_id=all_rooms[5].id, guest_name="Priya Patel", guest_email="priya@example.com", check_in=today + timedelta(days=10), check_out=today + timedelta(days=12), guests=2, total_price=4000.0),
        ]
        db.add_all(bookings)
        await db.flush()

        await db.commit()
        print(f"[OK] Seeded {len(hotels)} hotels, {len(all_rooms)} rooms, and {len(bookings)} bookings.")


if __name__ == "__main__":
    asyncio.run(seed())
