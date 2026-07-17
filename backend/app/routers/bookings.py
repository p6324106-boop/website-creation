from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..models import Booking, Room, User
from ..routers.auth import get_current_user_async
from ..schemas import BookingCreate, BookingResponse

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.post("", response_model=BookingResponse, status_code=201)
async def create_booking(
    booking_data: BookingCreate,
    db: AsyncSession = Depends(get_db),
):
    # verify room exists
    room_result = await db.execute(select(Room).where(Room.id == booking_data.room_id))
    room = room_result.scalar_one_or_none()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    # validate guest count
    if booking_data.guests > room.max_guests:
        raise HTTPException(
            status_code=400,
            detail=f"Room can accommodate at most {room.max_guests} guests",
        )

    # check availability
    overlapping_count_result = await db.execute(
        select(func.count(Booking.id)).where(
            Booking.room_id == room.id,
            Booking.check_in < booking_data.check_out,
            Booking.check_out > booking_data.check_in,
        )
    )
    booked_count = overlapping_count_result.scalar() or 0

    if booked_count >= room.total_rooms:
        raise HTTPException(
            status_code=409,
            detail="No rooms available for the selected dates",
        )

    # calculate price
    nights = (booking_data.check_out - booking_data.check_in).days
    total_price = room.price_per_night * nights

    booking = Booking(
        room_id=booking_data.room_id,
        guest_name=booking_data.guest_name,
        guest_email=booking_data.guest_email,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        guests=booking_data.guests,
        total_price=total_price,
    )
    db.add(booking)
    await db.commit()
    await db.refresh(booking)

    return booking


@router.post("/auth", response_model=BookingResponse, status_code=201)
async def create_booking_auth(
    booking_data: BookingCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user_async),
):
    # verify room exists
    room_result = await db.execute(select(Room).where(Room.id == booking_data.room_id))
    room = room_result.scalar_one_or_none()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    # validate guest count
    if booking_data.guests > room.max_guests:
        raise HTTPException(
            status_code=400,
            detail=f"Room can accommodate at most {room.max_guests} guests",
        )

    # check availability
    overlapping_count_result = await db.execute(
        select(func.count(Booking.id)).where(
            Booking.room_id == room.id,
            Booking.check_in < booking_data.check_out,
            Booking.check_out > booking_data.check_in,
        )
    )
    booked_count = overlapping_count_result.scalar() or 0

    if booked_count >= room.total_rooms:
        raise HTTPException(
            status_code=409,
            detail="No rooms available for the selected dates",
        )

    # calculate price
    nights = (booking_data.check_out - booking_data.check_in).days
    total_price = room.price_per_night * nights

    booking = Booking(
        room_id=booking_data.room_id,
        user_id=user.id,
        guest_name=booking_data.guest_name,
        guest_email=booking_data.guest_email,
        check_in=booking_data.check_in,
        check_out=booking_data.check_out,
        guests=booking_data.guests,
        total_price=total_price,
    )
    db.add(booking)
    await db.commit()
    await db.refresh(booking)

    return booking


@router.get("/my", response_model=list[BookingResponse])
async def get_my_bookings(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user_async),
):
    result = await db.execute(
        select(Booking)
        .where(Booking.user_id == user.id)
        .order_by(Booking.created_at.desc())
    )
    return result.scalars().all()


@router.get("/{booking_id}", response_model=BookingResponse)
async def get_booking(
    booking_id: int,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Booking).where(Booking.id == booking_id))
    booking = result.scalar_one_or_none()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    return booking
