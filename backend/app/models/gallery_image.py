from sqlalchemy import Boolean, Column, Integer, String, Text
from backend.app.db.base import Base


class GalleryImage(Base):
    __tablename__ = "gallery_images"

    id = Column(Integer, primary_key=True)
    image_path = Column(String(255), nullable=False)
    alt_sw = Column(String(240), nullable=False, default="")
    alt_en = Column(String(240), nullable=False, default="")
    is_active = Column(Boolean, nullable=False, default=True, index=True)
    sort_order = Column(Integer, nullable=False, default=0)
