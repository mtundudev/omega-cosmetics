from pydantic import BaseModel, Field


class AdminLogin(BaseModel):
    password: str = Field(..., min_length=1, description="Admin master password")


class AdminPasswordChange(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=12, max_length=128)


class TokenResponse(BaseModel):
    ok: bool = True
    message: str = "Login imefanikiwa"


class AdminStatus(BaseModel):
    authenticated: bool
    user: str = "admin"
