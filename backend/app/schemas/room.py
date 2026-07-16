from pydantic import BaseModel


class RoomBase(BaseModel):
    room_type: str
    price_per_night: float
    max_guests: int
    total_rooms: int


class RoomResponse(RoomBase):
    id: int
    hotel_id: int
    available_rooms: int | None = None  # computed during availability queries

    model_config = {"from_attributes": True}
