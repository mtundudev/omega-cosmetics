import datetime
from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text
from backend.app.db.base import Base


class LandingSlide(Base):
    __tablename__ = "landing_slides"

    id = Column(Integer, primary_key=True)
    image_path = Column(String(255), nullable=False)
    title_sw = Column(String(160), nullable=False, default="")
    title_en = Column(String(160), nullable=False, default="")
    caption_sw = Column(Text, nullable=False, default="")
    caption_en = Column(Text, nullable=False, default="")
    is_active = Column(Boolean, nullable=False, default=True, index=True)
    sort_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
