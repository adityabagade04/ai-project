from pydantic import BaseModel, EmailStr
from typing import Optional


class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str
    date_of_birth: str  # YYYY-MM-DD
    height: str  # e.g. "170 cm" or "5'7"
    weight: Optional[str] = None
    gender: Optional[str] = None
    blood_type: Optional[str] = None
    allergies: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class UpdatePasswordRequest(BaseModel):
    email: str
    new_password: str


class UserResponse(BaseModel):
    email: str
    access_token: str
    token_type: str = "bearer"
