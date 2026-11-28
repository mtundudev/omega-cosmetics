import datetime
from pydantic import BaseModel, Field


class LandingSlideCreate(BaseModel):
    image_path: str = Field(..., min_length=1, max_length=255)
    title_sw: str = Field(default="", max_length=160)
    title_en: str = Field(default="", max_length=160)
    caption_sw: str = Field(default="", max_length=2000)
    caption_en: str = Field(default="", max_length=2000)
    is_active: bool = True
    sort_order: int = Field(default=0, ge=0)


class LandingSlideUpdate(BaseModel):
    image_path: str | None = Field(default=None, min_length=1, max_length=255)
    title_sw: str | None = Field(default=None, max_length=160)
    title_en: str | None = Field(default=None, max_length=160)
    caption_sw: str | None = Field(default=None, max_length=2000)
    caption_en: str | None = Field(default=None, max_length=2000)
    is_active: bool | None = None
    sort_order: int | None = Field(default=None, ge=0)


class LandingSlideOut(LandingSlideCreate):
    id: int
    created_at: datetime.datetime

    class Config:
        from_attributes = True
