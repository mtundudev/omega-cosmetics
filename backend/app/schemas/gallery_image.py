from pydantic import BaseModel, Field


class GalleryImageCreate(BaseModel):
    image_path: str = Field(..., min_length=1, max_length=255)
    alt_sw: str = Field(default="", max_length=240)
    alt_en: str = Field(default="", max_length=240)
    is_active: bool = True
    sort_order: int = Field(default=0, ge=0)


class GalleryImageUpdate(BaseModel):
    image_path: str | None = Field(default=None, min_length=1, max_length=255)
    alt_sw: str | None = Field(default=None, max_length=240)
    alt_en: str | None = Field(default=None, max_length=240)
    is_active: bool | None = None
    sort_order: int | None = Field(default=None, ge=0)


class GalleryImageOut(GalleryImageCreate):
    id: int

    class Config:
        from_attributes = True
