from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..database import get_db
from ..models import Hotel
from ..schemas import HotelResponse

router = APIRouter(prefix="/api/hotels", tags=["hotels"])


@router.get("", response_model=list[HotelResponse])
async def list_hotels(
    city: str | None = Query(None, description="Filter by city"),
    name: str | None = Query(None, description="Filter by hotel name (partial match)"),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Hotel).options(selectinload(Hotel.rooms))

    if city:
        stmt = stmt.where(Hotel.city.ilike(f"%{city}%"))
    if name:
        stmt = stmt.where(Hotel.name.ilike(f"%{name}%"))

    result = await db.execute(stmt)
    hotels = result.scalars().unique().all()
    return hotels


@router.get("/{hotel_id}", response_model=HotelResponse)
async def get_hotel(
    hotel_id: int,
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Hotel)
        .options(selectinload(Hotel.rooms))
        .where(Hotel.id == hotel_id)
    )
    result = await db.execute(stmt)
    hotel = result.scalars().unique().one_or_none()

    if not hotel:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Hotel not found")

    return hotel
