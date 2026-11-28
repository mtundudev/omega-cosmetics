from sqlalchemy import Column, Integer, String
from backend.app.db.base import Base


class AdminCredential(Base):
    __tablename__ = "admin_credentials"

    id = Column(Integer, primary_key=True)
    password_hash = Column(String(256), nullable=False)
    session_version = Column(Integer, nullable=False, default=0)
