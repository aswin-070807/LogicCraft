from typing import Optional
from pydantic import BaseModel, Field


class SignUpRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=255)
    department: str = Field(..., min_length=2, max_length=80)
    password: str = Field(..., min_length=8, max_length=128)
    terms_accepted: bool


class SignInRequest(BaseModel):
    email: str
    password: str


class GoogleAuthRequest(BaseModel):
    id_token: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8, max_length=128)


class OnboardingRequest(BaseModel):
    department: Optional[str] = None
    experience_level: str
    preferred_language: str = "Python"


class StepUpdateRequest(BaseModel):
    current_unit_id: str
    current_step: str
    runs_delta: int = 0
    traces_delta: int = 0


class CompleteItemRequest(BaseModel):
    item_id: str


class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
