from datetime import date, datetime

from pydantic import BaseModel, EmailStr, Field, model_validator


class BookingCreate(BaseModel):
    room_id: int
    guest_name: str = Field(min_length=1, max_length=150)
    guest_email: EmailStr
    check_in: date
    check_out: date
    guests: int = Field(ge=1)

    @model_validator(mode="after")
    def validate_dates(self):
        if self.check_in >= self.check_out:
            raise ValueError("check_in must be before check_out")
        if self.check_in < date.today():
            raise ValueError("check_in cannot be in the past")
        return self


class BookingResponse(BaseModel):
    id: int
    room_id: int
    user_id: int | None = None
    guest_name: str
    guest_email: str
    check_in: date
    check_out: date
    guests: int
    total_price: float
    created_at: datetime

    model_config = {"from_attributes": True}
