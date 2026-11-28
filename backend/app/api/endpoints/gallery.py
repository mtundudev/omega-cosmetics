from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from backend.app.core.security import is_authenticated_admin, require_admin
from backend.app.db.session import get_db
from backend.app.models.gallery_image import GalleryImage
from backend.app.schemas.gallery_image import GalleryImageCreate, GalleryImageOut, GalleryImageUpdate

router = APIRouter(prefix="/gallery", tags=["Gallery"])


@router.get("", response_model=list[GalleryImageOut])
def list_gallery(
    request: Request,
    include_inactive: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    if include_inactive and not is_authenticated_admin(request, db):
        raise HTTPException(status_code=401, detail="Hujaidhinishwa kama admin.")
    query = db.query(GalleryImage)
    if not include_inactive:
        query = query.filter(GalleryImage.is_active.is_(True))
    return query.order_by(GalleryImage.sort_order.asc(), GalleryImage.id.asc()).all()


@router.post("", response_model=GalleryImageOut, status_code=201)
def create_gallery_image(
    payload: GalleryImageCreate,
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    image = GalleryImage(**payload.model_dump())
    db.add(image)
    db.commit()
    db.refresh(image)
    return image


@router.patch("/{image_id}", response_model=GalleryImageOut)
def update_gallery_image(
    image_id: int,
    payload: GalleryImageUpdate,
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    image = db.query(GalleryImage).filter(GalleryImage.id == image_id).first()
    if image is None:
        raise HTTPException(status_code=404, detail="Picha haikupatikana.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(image, key, value.strip() if isinstance(value, str) else value)
    db.commit()
    db.refresh(image)
    return image


@router.delete("/{image_id}", status_code=204)
def delete_gallery_image(
    image_id: int,
    db: Session = Depends(get_db),
    _: bool = Depends(require_admin),
):
    image = db.query(GalleryImage).filter(GalleryImage.id == image_id).first()
    if image is None:
        raise HTTPException(status_code=404, detail="Picha haikupatikana.")
    db.delete(image)
    db.commit()
