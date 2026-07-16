from datetime import date
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, model_validator

from .room import RoomResponse


class HotelBase(BaseModel):
    name: str
    description: str | None = None
    city: str
    address: str | None = None
    rating: float = 0.0
    image_url: str | None = None


class HotelResponse(HotelBase):
    id: int
    rooms: list[RoomResponse] = []

    model_config = {"from_attributes": True}


class HotelSearchParams(BaseModel):
    city: str | None = None
    name: str | None = None


class RoomAvailabilityParams(BaseModel):
    check_in: date
    check_out: date
    guests: int = Field(ge=1, default=1)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.check_in >= self.check_out:
            raise ValueError("check_in must be before check_out")
        return self
