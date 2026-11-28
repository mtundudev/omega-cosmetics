from sqlalchemy import Column, Integer, String, Text
from backend.app.db.base import Base


class AboutContent(Base):
    __tablename__ = "about_content"

    id = Column(Integer, primary_key=True)
    eyebrow_sw = Column(String(120), nullable=False, default="Kuhusu Sisi")
    eyebrow_en = Column(String(120), nullable=False, default="About Us")
    title_sw = Column(String(200), nullable=False, default="Hadithi ya Omega Cosmetics")
    title_en = Column(String(200), nullable=False, default="The Omega Cosmetics Story")
    description_sw = Column(Text, nullable=False, default="")
    description_en = Column(Text, nullable=False, default="")
    story_sw = Column(Text, nullable=False, default="")
    story_en = Column(Text, nullable=False, default="")
    story2_sw = Column(Text, nullable=False, default="")
    story2_en = Column(Text, nullable=False, default="")
    image_path = Column(String(255), nullable=True)
    values_heading_sw = Column(String(120), nullable=False, default="Misingi Yetu")
    values_heading_en = Column(String(120), nullable=False, default="Our Values")
    value1_title_sw = Column(String(120), nullable=False, default="Ubora")
    value1_title_en = Column(String(120), nullable=False, default="Quality")
    value1_text_sw = Column(Text, nullable=False, default="")
    value1_text_en = Column(Text, nullable=False, default="")
    value2_title_sw = Column(String(120), nullable=False, default="Uaminifu")
    value2_title_en = Column(String(120), nullable=False, default="Trust")
    value2_text_sw = Column(Text, nullable=False, default="")
    value2_text_en = Column(Text, nullable=False, default="")
    value3_title_sw = Column(String(120), nullable=False, default="Jumuiya")
    value3_title_en = Column(String(120), nullable=False, default="Community")
    value3_text_sw = Column(Text, nullable=False, default="")
    value3_text_en = Column(Text, nullable=False, default="")
