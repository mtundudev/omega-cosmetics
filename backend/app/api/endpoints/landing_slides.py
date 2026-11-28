from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from backend.app.core.security import is_authenticated_admin, require_admin
from backend.app.db.session import get_db
from backend.app.models.landing_slide import LandingSlide
from backend.app.schemas.landing_slide import (
    LandingSlideCreate,
    LandingSlideOut,
    LandingSlideUpdate,
)

router = APIRouter(prefix="/landing-slides", tags=["Landing Slides"])


@router.get("", response_model=list[LandingSlideOut])
def list_landing_slides(
    request: Request,
    include_inactive: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    if include_inactive and not is_authenticated_admin(request, db):
        raise HTTPException(status_code=401, detail="Hujaidhinishwa kama admin.")
    query = db.query(LandingSlide)
    if not include_inactive:
        query = query.filter(LandingSlide.is_active.is_(True))
    return query.order_by(LandingSlide.sort_order.asc(), LandingSlide.id.asc()).all()


@router.post("", response_model=LandingSlideOut, status_code=201)
def create_landing_slide(
    payload: LandingSlideCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    slide = LandingSlide(**payload.model_dump())
    db.add(slide)
    db.commit()
    db.refresh(slide)
    return slide


@router.patch("/{slide_id}", response_model=LandingSlideOut)
def update_landing_slide(
    slide_id: int,
    payload: LandingSlideUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    slide = db.query(LandingSlide).filter(LandingSlide.id == slide_id).first()
    if slide is None:
        raise HTTPException(status_code=404, detail="Picha ya landing page haikupatikana.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(slide, key, value.strip() if isinstance(value, str) else value)
    db.commit()
    db.refresh(slide)
    return slide


@router.delete("/{slide_id}", status_code=204)
def delete_landing_slide(
    slide_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    slide = db.query(LandingSlide).filter(LandingSlide.id == slide_id).first()
    if slide is None:
        raise HTTPException(status_code=404, detail="Picha ya landing page haikupatikana.")
    db.delete(slide)
    db.commit()
