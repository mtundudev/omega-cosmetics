from pydantic import BaseModel, Field


class AboutContentOut(BaseModel):
    eyebrow_sw: str
    eyebrow_en: str
    title_sw: str
    title_en: str
    description_sw: str
    description_en: str
    story_sw: str
    story_en: str
    story2_sw: str
    story2_en: str
    image_path: str | None = None
    values_heading_sw: str
    values_heading_en: str
    value1_title_sw: str
    value1_title_en: str
    value1_text_sw: str
    value1_text_en: str
    value2_title_sw: str
    value2_title_en: str
    value2_text_sw: str
    value2_text_en: str
    value3_title_sw: str
    value3_title_en: str
    value3_text_sw: str
    value3_text_en: str


class AboutContentUpdate(AboutContentOut):
    eyebrow_sw: str = Field(..., min_length=2, max_length=120)
    eyebrow_en: str = Field(..., min_length=2, max_length=120)
    title_sw: str = Field(..., min_length=2, max_length=200)
    title_en: str = Field(..., min_length=2, max_length=200)
