"""Seed the database with sample users, hotels, rooms, and bookings."""
import asyncio
from datetime import date, timedelta

from sqlalchemy import select

from app.auth import hash_password
from app.database import async_session
from app.models import Booking, Hotel, Room, User


async def seed():
    async with async_session() as db:
        # ── Sample Users ──
        users_data = [
            ("john_doe", "john@example.com", "password123"),
            ("jane_smith", "jane@example.com", "password123"),
            ("test_user", "test@example.com", "test1234"),
            ("admin", "admin@example.com", "admin123"),
        ]
        created_users = []
        for uname, email, pwd in users_data:
            existing = await db.execute(select(User).where(User.username == uname))
            if existing.scalar_one_or_none():
                continue
            user = User(username=uname, email=email, hashed_password=hash_password(pwd))
            db.add(user)
            await db.flush()
            created_users.append(user)

        # ── Hotels (30 hotels across 18 cities) ──
        hotels_data = [
            # Mumbai (3)
            ("The Grand Palace", "A luxurious 5-star hotel in the heart of the city with stunning sea views and world-class amenities.", "Mumbai", "123 Marine Drive, Mumbai 400001", 4.8, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),
            ("Sahara Star", "Iconic luxury hotel near the airport with a massive indoor lagoon and tropical gardens.", "Mumbai", "Western Express Highway, Mumbai 400099", 4.5, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),
            ("Bombay Backpackers", "Budget-friendly boutique hotel in trendy Bandra with a vibrant social atmosphere.", "Mumbai", "Hill Road, Bandra West, Mumbai 400050", 3.8, "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),

            # Delhi (3)
            ("The Imperial Delhi", "Heritage luxury hotel blending colonial charm with modern sophistication near Connaught Place.", "Delhi", "Janpath Lane, Connaught Place, Delhi 110001", 4.7, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),
            ("Delhi Royale Suites", "Contemporary business hotel with panoramic city views and a rooftop infinity pool.", "Delhi", "Barakhamba Road, Delhi 110001", 4.3, "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),
            ("Hauz Khas Haveli", "Boutique stay in a restored mansion near the trendy Hauz Khas village.", "Delhi", "Hauz Khas Village, Delhi 110016", 4.1, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),

            # Goa (3)
            ("Ocean Breeze Resort", "Beachfront resort offering relaxing stays with beautiful ocean views and premium service.", "Goa", "Calangute Beach Road, Goa 403516", 4.5, "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),
            ("Casa Portuguesa", "Charming Portuguese-style villa surrounded by lush coconut groves in South Goa.", "Goa", "Palolem Beach Road, Canacona, Goa 403702", 4.6, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),
            ("Anjuna Waves", "Hippie-chic beach huts with live music and a buzzing nightlife scene in North Goa.", "Goa", "Anjuna Beach, Goa 403509", 4.0, "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),

            # Bangalore (2)
            ("Cyber Hub Suites", "Modern business hotel in the IT corridor with conference facilities and a tech lounge.", "Bangalore", "Outer Ring Road, Bangalore 560103", 4.2, "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),
            ("Cubbon Park Residency", "Elegant garden-view hotel steps from Cubbon Park, ideal for leisure and business.", "Bangalore", "Kasturba Road, Bangalore 560001", 4.4, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),

            # Jaipur (2)
            ("Royal Heritage Haveli", "Experience royal Rajasthani hospitality in a restored heritage property.", "Jaipur", "MI Road, Jaipur 302001", 4.6, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),
            ("Amer Fort View", "Boutique hotel with stunning views of Amer Fort and the Aravalli hills.", "Jaipur", "Amer Road, Jaipur 302002", 4.3, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),

            # Shimla
            ("Mountain View Inn", "Cozy mountain retreat with panoramic views, perfect for nature lovers.", "Shimla", "Mall Road, Shimla 171001", 4.3, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),

            # Alleppey
            ("Backwaters Retreat", "Traditional Kerala houseboat experience on the serene backwaters with authentic cuisine.", "Alleppey", "Punnamada Lake, Alleppey 688001", 4.7, "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),

            # Chennai (2)
            ("Marina Bay Grande", "Premium beachfront hotel on Marina Beach with authentic South Indian spa treatments.", "Chennai", "Marina Beach Road, Chennai 600004", 4.4, "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),
            ("ECR Seashell Resort", "Tropical beach resort on East Coast Road, perfect for weekend getaways from the city.", "Chennai", "East Coast Road, Chennai 600119", 4.1, "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),

            # Kolkata
            ("The Bengal Club", "Colonial-era elegance meets modern comfort in the cultural capital of India.", "Kolkata", "Chowringhee Road, Kolkata 700013", 4.5, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),
            ("Tagore's Retreat", "Art-inspired boutique hotel in the heart of old Kolkata near Victoria Memorial.", "Kolkata", "AJCB Bose Road, Kolkata 700017", 4.2, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),

            # Hyderabad
            ("Deccan Pearl Palace", "Opulent Nizam-inspired luxury hotel near HITEC City with world-class biryani.", "Hyderabad", "HITEC City, Hyderabad 500081", 4.5, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),
            ("Charminar Courtyard", "Heritage stay in the old city with rooftop views of the iconic Charminar.", "Hyderabad", "Patthargatti Road, Hyderabad 500002", 4.0, "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),

            # Udaipur
            ("Lake Pichola Palace", "Romantic lakeside palace hotel with private boat rides and candlelit dinners.", "Udaipur", "Lake Pichola, Udaipur 313001", 4.9, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),

            # Agra
            ("Taj View Pavilion", "Elegant hotel with breathtaking sunrise views of the Taj Mahal from every room.", "Agra", "Taj East Gate Road, Agra 282001", 4.6, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),

            # Varanasi
            ("Ganges Serenity", "Spiritual retreat on the ghats of the holy Ganges with yoga and meditation sessions.", "Varanasi", "Assi Ghat, Varanasi 221005", 4.4, "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),

            # Manali
            ("Snow Peak Lodge", "Alpine-style wooden chalet in the Himalayas with ski-in/ski-out access.", "Manali", "Solang Valley Road, Manali 175131", 4.3, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),

            # Kochi
            ("Fort Kochi Heritage", "Dutch-colonial boutique hotel with spice garden and Kathakali performances.", "Kochi", "Princess Street, Fort Kochi 682001", 4.4, "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),

            # Ooty
            ("Nilgiri Tea Estate", "Charming plantation bungalow nestled among rolling tea gardens with misty valley views.", "Ooty", "Coonoor Road, Ooty 643001", 4.5, "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),

            # Amritsar
            ("Golden Temple Residency", "Warm Punjabi hospitality steps away from the Golden Temple with complimentary langar.", "Amritsar", "Golden Temple Road, Amritsar 143001", 4.3, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),

            # Ladakh (2)
            ("Nubra Valley Camp", "Luxury desert camp amidst the stunning sand dunes of Nubra with double-humped camel rides.", "Ladakh", "Nubra Valley, Ladakh 194401", 4.8, "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=600"),
            ("Pangong Lake Retreat", "Eco-friendly cottages on the banks of the mesmerizing Pangong Lake with stargazing decks.", "Ladakh", "Pangong Tso, Ladakh 194101", 4.9, "https://images.unsplash.com/photo-1605640840605-1e7c0e3b9d4d?w=600"),

            # Kerala — Munnar (2)
            ("Munnar Tea Valley Resort", "Luxury plantation stay amidst endless tea gardens with panoramic Western Ghats views.", "Munnar", "Munnar Tea Estate Road, Munnar 685612", 4.7, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),
            ("Cloud Nine Munnar", "Boutique treehouse resort perched high above the clouds with private waterfall access.", "Munnar", "Chinnakanal Road, Munnar 685618", 4.6, "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),

            # Kerala — Thekkady
            ("Periyar Jungle Lodge", "Wildlife-themed jungle resort bordering Periyar Tiger Reserve with bamboo rafting.", "Thekkady", "Periyar Wildlife Sanctuary, Thekkady 685536", 4.5, "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),

            # Rishikesh (2)
            ("Ganga Vatika Retreat", "Serene riverside resort with private ghats, yoga shalas, and Ayurvedic spa overlooking the Ganges.", "Rishikesh", "Tapovan, Rishikesh 249192", 4.6, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),
            ("Adventure Valley Rishikesh", "Adventure-centric resort with rafting, bungee jumping & cliff camping packages.", "Rishikesh", "Shivpuri, Rishikesh 249192", 4.4, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),

            # Darjeeling (2)
            ("Kanchenjunga View Heritage", "Colonial-era heritage hotel with stunning Kanchenjunga sunrise views from every room.", "Darjeeling", "Mall Road, Darjeeling 734101", 4.5, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),
            ("Happy Valley Tea Bungalow", "Restored tea planter's bungalow surrounded by organic tea gardens with tea-tasting sessions.", "Darjeeling", "Happy Valley Tea Estate, Darjeeling 734101", 4.4, "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),

            # Jodhpur
            ("Mehrangarh Haveli Suites", "Blue-city boutique hotel with Mehrangarh Fort views, rooftop dining, and Rajasthani folk evenings.", "Jodhpur", "Navchokiya Road, Jodhpur 342001", 4.5, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),

            # Pondicherry (2)
            ("French Quarter Maison", "Charming Franco-Tamil boutique hotel in White Town with private courtyards & bicycle tours.", "Pondicherry", "Rue Romain Rolland, White Town, Pondicherry 605001", 4.6, "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),
            ("Serenity Beach Resort", "Beachfront eco-resort on the Coromandel coast with surfing lessons & yoga by the sea.", "Pondicherry", "Serenity Beach Road, Pondicherry 605008", 4.3, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),

            # Andaman (2)
            ("Havelock Island Retreat", "Barefoot luxury eco-resort on Radhanagar Beach with private candlelit dinners by the sea.", "Andaman", "Radhanagar Beach, Havelock Island 744211", 4.8, "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),
            ("Neil Island Lagoon", "Tropical island resort with turquoise-water lagoon views, scuba diving & sea walk packages.", "Andaman", "Laxmanpur Beach, Neil Island 744104", 4.7, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),

            # Coorg (2)
            ("Misty Woods Coorg", "Coffee plantation homestay-style resort with private waterfall treks and Kodava cuisine.", "Coorg", "Madikeri-Mysore Road, Coorg 571201", 4.5, "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),
            ("Abbey Falls Resort", "Nature resort nestled next to Abbey Falls with spice garden walks & bird watching trails.", "Coorg", "Abbey Falls Road, Madikeri, Coorg 571201", 4.3, "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600"),

            # Mysore
            ("Mysore Palace View", "Heritage hotel with direct views of illuminated Mysore Palace, silk shopping tours & sandalwood spa.", "Mysore", "Palace Road, Mysore 570001", 4.4, "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600"),

            # Pushkar
            ("Desert Rose Pushkar", "Bohemian-luxe desert camp with camel safaris, hot air ballooning, and Rajasthani cultural nights.", "Pushkar", "Pushkar Lake Road, Pushkar 305022", 4.3, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600"),

            # Sikkim — Gangtok
            ("Himalayan Orchid Retreat", "Boutique mountain hotel with orchid gardens, monastery treks, and panoramic Kanchenjunga views.", "Gangtok", "MG Marg, Gangtok 737101", 4.5, "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600"),

            # Kasol
            ("Parvati Valley Heights", "Hippie-chic riverside resort with bonfire nights, Israeli cafe, and Kheerganga trek packages.", "Kasol", "Manikaran Road, Kasol 175105", 4.2, "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600"),

            # Lakshadweep
            ("Kavaratti Blue Lagoon", "Exclusive overwater bungalow resort with glass-bottom boat rides and coral reef snorkelling.", "Lakshadweep", "Kavaratti Island, Lakshadweep 682555", 4.8, "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=600"),
        ]

        hotels = []
        for name, desc, city, addr, rating, img in hotels_data:
            hotel = Hotel(name=name, description=desc, city=city, address=addr, rating=rating, image_url=img)
            db.add(hotel)
            hotels.append(hotel)

        await db.flush()

        # ── Room types per hotel (different price tiers by city tier) ──
        metro_cities = {"Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata"}
        premium_cities = {"Goa", "Jaipur", "Udaipur", "Agra", "Kochi", "Jodhpur", "Mysore", "Pondicherry"}
        hill_cities = {"Shimla", "Manali", "Ooty", "Darjeeling", "Munnar", "Gangtok", "Coorg", "Kasol"}
        adventure_cities = {"Ladakh", "Rishikesh", "Pushkar", "Thekkady"}
        island_cities = {"Andaman", "Lakshadweep"}
        budget_cities = {"Alleppey", "Varanasi", "Amritsar"}

        all_rooms = []
        for hotel in hotels:
            if hotel.city in metro_cities:
                room_configs = [
                    ("SINGLE", 2500.0, 1, 12),
                    ("DOUBLE", 4000.0, 2, 15),
                    ("DELUXE", 7000.0, 3, 8),
                    ("SUITE", 12000.0, 4, 5),
                ]
            elif hotel.city in premium_cities:
                room_configs = [
                    ("SINGLE", 2000.0, 1, 10),
                    ("DOUBLE", 3500.0, 2, 12),
                    ("DELUXE", 5500.0, 3, 6),
                    ("SUITE", 9000.0, 4, 4),
                ]
            elif hotel.city in hill_cities:
                room_configs = [
                    ("SINGLE", 1200.0, 1, 8),
                    ("DOUBLE", 2200.0, 2, 10),
                    ("DELUXE", 3500.0, 3, 5),
                    ("SUITE", 6000.0, 4, 3),
                ]
            elif hotel.city in adventure_cities:
                room_configs = [
                    ("SINGLE", 3000.0, 1, 8),
                    ("DOUBLE", 5000.0, 2, 10),
                    ("DELUXE", 8000.0, 3, 6),
                    ("SUITE", 14000.0, 4, 4),
                ]
            elif hotel.city in island_cities:
                room_configs = [
                    ("SINGLE", 3500.0, 1, 6),
                    ("DOUBLE", 6000.0, 2, 8),
                    ("DELUXE", 10000.0, 3, 4),
                    ("SUITE", 18000.0, 4, 3),
                ]
            else:
                room_configs = [
                    ("SINGLE", 1000.0, 1, 6),
                    ("DOUBLE", 1800.0, 2, 8),
                    ("DELUXE", 3000.0, 3, 4),
                    ("SUITE", 5000.0, 4, 2),
                ]

            for rtype, price, max_g, total in room_configs:
                room = Room(
                    hotel_id=hotel.id,
                    room_type=rtype,
                    price_per_night=price,
                    max_guests=max_g,
                    total_rooms=total,
                )
                db.add(room)
                await db.flush()
                all_rooms.append(room)

        # ── Sample bookings (linked to users) ──
        today = date.today()
        if created_users:
            bookings = [
                Booking(room_id=all_rooms[1].id, user_id=created_users[0].id, guest_name="Rahul Sharma", guest_email="john@example.com", check_in=today + timedelta(days=5), check_out=today + timedelta(days=8), guests=2, total_price=12000.0),
                Booking(room_id=all_rooms[5].id, user_id=created_users[1].id, guest_name="Priya Patel", guest_email="jane@example.com", check_in=today + timedelta(days=10), check_out=today + timedelta(days=12), guests=2, total_price=7000.0),
                Booking(room_id=all_rooms[50].id, user_id=created_users[0].id, guest_name="Rahul Sharma", guest_email="john@example.com", check_in=today + timedelta(days=20), check_out=today + timedelta(days=23), guests=2, total_price=10500.0),
                Booking(room_id=all_rooms[100].id, user_id=created_users[2].id, guest_name="Test User", guest_email="test@example.com", check_in=today + timedelta(days=3), check_out=today + timedelta(days=6), guests=1, total_price=3000.0),
            ]
            db.add_all(bookings)

        await db.commit()
        total_bookings = 4 if created_users else 0
        print(f"[OK] Seeded {len(created_users)} users, {len(hotels)} hotels, {len(all_rooms)} rooms, and {total_bookings} bookings.")


if __name__ == "__main__":
    asyncio.run(seed())
