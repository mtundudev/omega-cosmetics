import unittest
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.api.endpoints.auth import router
from backend.app.core.config import settings
from backend.app.db.base import Base
from backend.app.db.session import get_db
from backend.app.models.admin_credential import AdminCredential


class AdminPasswordChangeTests(unittest.TestCase):
    def test_password_change_persists_and_revokes_existing_sessions(self):
        engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        AdminCredential.__table__.create(bind=engine)
        test_session = sessionmaker(bind=engine)
        app = FastAPI()
        app.include_router(router)

        def override_get_db():
            db = test_session()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db
        old_password = "old-admin-password-123"
        new_password = "new-admin-password-456"

        try:
            with (
                patch.object(settings, "ADMIN_PASSWORD", old_password),
                patch.object(settings, "SECRET_KEY", "test-secret-key-for-password-tests"),
                TestClient(app) as client,
            ):
                login = client.post("/admin/login", json={"password": old_password})
                self.assertEqual(login.status_code, 200)
                old_session = client.cookies.get(settings.ADMIN_SESSION_COOKIE)
                self.assertIsNotNone(old_session)

                changed = client.post(
                    "/admin/change-password",
                    json={
                        "current_password": old_password,
                        "new_password": new_password,
                    },
                )
                self.assertEqual(changed.status_code, 200, changed.text)
                with TestClient(app) as stale_client:
                    stale_client.cookies.set(settings.ADMIN_SESSION_COOKIE, old_session)
                    self.assertFalse(stale_client.get("/admin/me").json()["authenticated"])
                self.assertEqual(
                    client.post("/admin/login", json={"password": old_password}).status_code,
                    401,
                )

                new_login = client.post("/admin/login", json={"password": new_password})
                self.assertEqual(new_login.status_code, 200, new_login.text)
                self.assertTrue(client.get("/admin/me").json()["authenticated"])
        finally:
            engine.dispose()


if __name__ == "__main__":
    unittest.main()
