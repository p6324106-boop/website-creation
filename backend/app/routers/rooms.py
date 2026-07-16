from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..database import get_db
from ..models import Booking, Hotel, Room
from ..schemas import RoomAvailabilityParams, RoomResponse

router = APIRouter(prefix="/api/hotels", tags=["rooms"])


@router.get("/{hotel_id}/rooms", response_model=list[RoomResponse])
async def list_available_rooms(
    hotel_id: int,
    check_in: str = Query(..., description="Check-in date (YYYY-MM-DD)"),
    check_out: str = Query(..., description="Check-out date (YYYY-MM-DD)"),
    guests: int = Query(1, ge=1, description="Number of guests"),
    db: AsyncSession = Depends(get_db),
):
    # validate params
    params = RoomAvailabilityParams(
        check_in=check_in,  # type: ignore
        check_out=check_out,  # type: ignore
        guests=guests,
    )

    # verify hotel exists
    hotel_result = await db.execute(select(Hotel).where(Hotel.id == hotel_id))
    if not hotel_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Hotel not found")

    # get all rooms for hotel matching guest capacity
    rooms_result = await db.execute(
        select(Room).where(
            Room.hotel_id == hotel_id,
            Room.max_guests >= params.guests,
        )
    )
    rooms = rooms_result.scalars().all()

    available_rooms_response = []
    for room in rooms:
        # count overlapping bookings for this room in the date range
        overlapping_count_result = await db.execute(
            select(func.count(Booking.id)).where(
                Booking.room_id == room.id,
                Booking.check_in < params.check_out,
                Booking.check_out > params.check_in,
            )
        )
        booked_count = overlapping_count_result.scalar() or 0
        available = room.total_rooms - booked_count

        if available > 0:
            room_response = RoomResponse.model_validate(room)
            room_response.available_rooms = available
            available_rooms_response.append(room_response)

    return available_rooms_response
