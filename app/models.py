from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    department = Column(String(80), nullable=True)
    password_hash = Column(String(255), nullable=True)
    auth_provider = Column(String(30), default="local", nullable=False)
    google_sub = Column(String(255), nullable=True, unique=True)
    onboarded = Column(Boolean, default=False, nullable=False)
    experience_level = Column(String(50), nullable=True)
    preferred_language = Column(String(40), default="Python", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    progress = relationship("UserProgress", back_populates="user", uselist=False, cascade="all, delete-orphan")
    certificate = relationship("Certificate", back_populates="user", uselist=False, cascade="all, delete-orphan")


class UserProgress(Base):
    __tablename__ = "user_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    xp = Column(Integer, default=0, nullable=False)
    streak = Column(Integer, default=1, nullable=False)
    runs = Column(Integer, default=0, nullable=False)
    traces = Column(Integer, default=0, nullable=False)
    current_unit_id = Column(String(60), default="py-01-intro", nullable=False)
    current_step = Column(String(20), default="Story", nullable=False)
    completed_units_json = Column(Text, default="[]", nullable=False)
    solved_challenges_json = Column(Text, default="[]", nullable=False)
    completed_projects_json = Column(Text, default="[]", nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="progress")


class Certificate(Base):
    __tablename__ = "certificates"

    id = Column(Integer, primary_key=True, index=True)
    cert_code = Column(String(32), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    holder_name = Column(String(120), nullable=False)
    department = Column(String(80), nullable=True)
    track_name = Column(String(120), default="Python Basics", nullable=False)
    issued_date = Column(String(20), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="certificate")


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String(128), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
