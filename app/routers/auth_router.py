from datetime import datetime, timedelta, timezone
import json
import secrets
import smtplib
from email.message import EmailMessage
import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.auth import create_access_token, get_current_user, hash_password, verify_password
from app.config import settings
from app.database import get_db
from app.models import PasswordResetToken, User, UserProgress
from app.schemas import (
    ForgotPasswordRequest,
    GoogleAuthRequest,
    ResetPasswordRequest,
    SignInRequest,
    SignUpRequest,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


def serialize_user(user: User) -> dict:
    prog = user.progress
    cert = user.certificate
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "department": user.department,
        "auth_provider": user.auth_provider,
        "onboarded": user.onboarded,
        "experience_level": user.experience_level,
        "preferred_language": user.preferred_language,
        "progress": {
            "xp": prog.xp if prog else 0,
            "streak": prog.streak if prog else 1,
            "runs": prog.runs if prog else 0,
            "traces": prog.traces if prog else 0,
            "current_unit_id": prog.current_unit_id if prog else "py-01-intro",
            "current_step": prog.current_step if prog else "Story",
            "completed_units": json.loads(prog.completed_units_json) if prog else [],
            "solved_challenges": json.loads(prog.solved_challenges_json) if prog else [],
            "completed_projects": json.loads(prog.completed_projects_json) if prog else [],
        },
        "certificate": {
            "cert_code": cert.cert_code,
            "holder_name": cert.holder_name,
            "department": cert.department,
            "track_name": cert.track_name,
            "issued_date": cert.issued_date,
        } if cert else None,
    }


def _send_reset_email(to_email: str, reset_url: str) -> bool:
    if not settings.SMTP_HOST or not settings.SMTP_USER:
        return False
    try:
        msg = EmailMessage()
        msg["Subject"] = "LogicCraft — Reset Your Password"
        msg["From"] = settings.SMTP_FROM
        msg["To"] = to_email
        msg.set_content(
            f"Reset your LogicCraft password using the link below (valid for 30 minutes):\n\n{reset_url}\n\n"
            "If you did not request this, you can safely ignore this email."
        )
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASS)
            server.send_message(msg)
        return True
    except Exception:
        return False


@router.get("/config")
def auth_config():
    return {"google_client_id": settings.GOOGLE_CLIENT_ID or None}


@router.post("/signup", status_code=status.HTTP_201_CREATED)
def signup(payload: SignUpRequest, db: Session = Depends(get_db)):
    if not payload.terms_accepted:
        raise HTTPException(status_code=400, detail="Please accept the Terms and Privacy Policy.")
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    user = User(
        full_name=payload.full_name.strip(),
        email=email,
        department=payload.department.strip(),
        password_hash=hash_password(payload.password),
        auth_provider="local",
        onboarded=False,
    )
    db.add(user)
    db.flush()

    progress = UserProgress(user_id=user.id)
    db.add(progress)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email)
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@router.post("/signin")
def signin(payload: SignInRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash or ""):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")

    token = create_access_token(user.id, user.email)
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@router.post("/google")
def google_signin(payload: GoogleAuthRequest, db: Session = Depends(get_db)):
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=501,
            detail="Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID to your .env file.",
        )
    try:
        resp = httpx.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": payload.id_token},
            timeout=8.0,
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid Google token")
        info = resp.json()
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=502, detail="Could not verify Google token")

    if info.get("aud") != settings.GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=401, detail="Google token audience mismatch")

    email = (info.get("email") or "").strip().lower()
    sub = info.get("sub")
    name = (info.get("name") or email.split("@")[0] or "Learner").strip()
    if not email:
        raise HTTPException(status_code=400, detail="Google account did not return an email")

    user = db.query(User).filter((User.google_sub == sub) | (User.email == email)).first()
    if not user:
        user = User(
            full_name=name,
            email=email,
            department=None,
            password_hash=None,
            auth_provider="google",
            google_sub=sub,
            onboarded=False,
        )
        db.add(user)
        db.flush()
        db.add(UserProgress(user_id=user.id))
        db.commit()
        db.refresh(user)
    elif not user.google_sub and sub:
        user.google_sub = sub
        db.commit()
        db.refresh(user)

    token = create_access_token(user.id, user.email)
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    dev_reset_url = None

    if user:
        token = secrets.token_urlsafe(32)
        reset_rec = PasswordResetToken(
            user_id=user.id,
            token=token,
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=30),
            used=False,
        )
        db.add(reset_rec)
        db.commit()

        reset_url = f"{settings.APP_BASE_URL}/#/reset-password?token={token}"
        sent = _send_reset_email(email, reset_url)
        if not sent and settings.IS_DEV:
            dev_reset_url = f"#/reset-password?token={token}"

    out = {"message": "If an account exists for that email, a password reset link has been sent."}
    if dev_reset_url:
        out["dev_reset_url"] = dev_reset_url
    return out


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    rec = db.query(PasswordResetToken).filter(PasswordResetToken.token == payload.token).first()
    if not rec or rec.used:
        raise HTTPException(status_code=400, detail="Reset link is invalid or has already been used.")
    expires = rec.expires_at
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Reset link has expired. Please request a new one.")

    user = db.query(User).filter(User.id == rec.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    user.password_hash = hash_password(payload.new_password)
    rec.used = True
    db.commit()
    return {"message": "Password updated successfully. You can now sign in."}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {"user": serialize_user(current_user)}
