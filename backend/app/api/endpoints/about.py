from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.core.security import require_admin
from backend.app.db.session import get_db
from backend.app.models.about import AboutContent
from backend.app.schemas.about import AboutContentOut, AboutContentUpdate

router = APIRouter(prefix="/about", tags=["About"])


def _get_or_create_about(db: Session) -> AboutContent:
    content = db.query(AboutContent).filter(AboutContent.id == 1).first()
    if content:
        return content
    content = AboutContent(
        id=1,
        eyebrow_sw="Kuhusu Sisi",
        eyebrow_en="About Us",
        title_sw="Hadithi ya Omega Cosmetics",
        title_en="The Omega Cosmetics Story",
        description_sw="Tulianzishwa kwa lengo moja: kuhakikisha kila mteja anapata bidhaa za vipodozi zenye ubora wa kimataifa, kwa bei nafuu na ushauri sahihi.",
        description_en="We began with one goal: to help every customer find quality beauty products at fair prices, with advice they can trust.",
        story_sw="Omega Cosmetics ilianza Mwanjerwa jijini Mbeya, ikilenga kuleta mapinduzi chanya kwenye sekta ya urembo kwa kutoa bidhaa salama na bora za ngozi, uso na nywele. Leo, tumekuwa kitovu cha uaminifu kwa maelfu ya wateja mkoani Mbeya na kote nchini.",
        story_en="Omega Cosmetics began in Mwanjerwa, Mbeya, to bring safe, quality skincare, makeup and haircare to our community.",
        story2_sw="Tunaamini kuwa urembo wa kweli unaanzia kwenye kujiamini.",
        story2_en="We believe true beauty begins with confidence.",
        value1_title_sw="Ubora",
        value1_title_en="Quality",
        value1_text_sw="Kila bidhaa tunayouza imepitia uchunguzi wa ubora kabla ya kufika dukani.",
        value1_text_en="Every product is checked for quality before it reaches our shelves.",
        value2_title_sw="Uaminifu",
        value2_title_en="Trust",
        value2_text_sw="Tunauza bidhaa halisi tu, hakuna nakala au bidhaa feki.",
        value2_text_en="We sell authentic products only, never counterfeits.",
        value3_title_sw="Jumuiya",
        value3_title_en="Community",
        value3_text_sw="Tunawekeza katika mafunzo ya urembo na kuwawezesha wanawake na vijana kujiamini.",
        value3_text_en="We invest in beauty education and help women and young people grow in confidence.",
        values_heading_sw="Misingi Yetu",
        values_heading_en="Our Values",
    )
    db.add(content)
    db.commit()
    db.refresh(content)
    return content


@router.get("", response_model=AboutContentOut)
def get_about(db: Session = Depends(get_db)):
    return _get_or_create_about(db)


@router.put("", response_model=AboutContentOut)
def update_about(
    payload: AboutContentUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    content = _get_or_create_about(db)
    for field, value in payload.model_dump().items():
        setattr(content, field, value)
    db.commit()
    db.refresh(content)
    return content
