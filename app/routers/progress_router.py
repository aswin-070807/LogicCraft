from datetime import datetime, timezone
import hashlib
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.auth import get_current_user
from app.database import get_db
from app.models import Certificate, User, UserProgress
from app.routers.auth_router import serialize_user
from app.schemas import CompleteItemRequest, OnboardingRequest, ProfileUpdateRequest, StepUpdateRequest

router = APIRouter(prefix="/api/progress", tags=["progress"])

# Canonical server-side XP tables (browser totals are never trusted)
UNIT_XP_MAP = {
    "py-01-intro": 30,
    "py-02-how-runs": 35,
    "py-03-vars": 40,
    "py-04-types": 40,
    "py-05-math": 45,
    "py-06-input-print": 45,
    "py-07-if-else": 55,
    "py-08-for-loops": 60,
    "py-09-while-loops": 60,
    "py-10-lists": 65,
    "py-11-functions": 70,
    "py-12-capstone": 100,
}

CHALLENGE_XP_MAP = {
    "ch-pred-1": 25,
    "ch-pred-2": 30,
    "ch-pred-3": 35,
    "ch-bug-1": 40,
    "ch-bug-2": 45,
    "ch-puz-1": 50,
}

PROJECT_XP_MAP = {
    "proj-cgpa": 80,
    "proj-attendance": 80,
    "proj-quiz": 90,
}


def _generate_cert_code(user_id: int, full_name: str, year: int) -> str:
    raw = f"LC-{year}-PY-{user_id}-{full_name.strip().upper()}".encode("utf-8")
    digest = hashlib.sha256(raw).hexdigest().upper()
    # Deterministic 6-character alphanumeric suffix
    chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    code = "".join(chars[int(digest[i * 2 : i * 2 + 2], 16) % len(chars)] for i in range(6))
    return f"LC-{year}-PY-{code}"


def _ensure_progress(db: Session, user: User) -> UserProgress:
    if not user.progress:
        prog = UserProgress(user_id=user.id)
        db.add(prog)
        db.commit()
        db.refresh(user)
    return user.progress


@router.post("/onboarding")
def save_onboarding(
    payload: OnboardingRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.department and payload.department.strip():
        current_user.department = payload.department.strip()
    if not current_user.department:
        raise HTTPException(status_code=400, detail="Please select your department.")
    current_user.experience_level = payload.experience_level.strip()
    current_user.preferred_language = payload.preferred_language.strip() or "Python"
    current_user.onboarded = True
    _ensure_progress(db, current_user)
    db.commit()
    db.refresh(current_user)
    return {"user": serialize_user(current_user)}


@router.post("/step")
def update_step(
    payload: StepUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    prog = _ensure_progress(db, current_user)
    if payload.current_unit_id in UNIT_XP_MAP:
        prog.current_unit_id = payload.current_unit_id
    if payload.current_step in {"Story", "Watch", "Predict", "Write", "Recap"}:
        prog.current_step = payload.current_step
    if payload.runs_delta > 0:
        prog.runs += min(payload.runs_delta, 10)
    if payload.traces_delta > 0:
        prog.traces += min(payload.traces_delta, 10)
    db.commit()
    db.refresh(current_user)
    return {"user": serialize_user(current_user)}


@router.post("/complete-unit")
def complete_unit(
    payload: CompleteItemRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    unit_id = payload.item_id
    if unit_id not in UNIT_XP_MAP:
        raise HTTPException(status_code=400, detail="Unknown unit ID")

    prog = _ensure_progress(db, current_user)
    completed = json.loads(prog.completed_units_json or "[]")
    xp_awarded = 0
    if unit_id not in completed:
        completed.append(unit_id)
        xp_awarded = UNIT_XP_MAP[unit_id]
        prog.xp += xp_awarded
        prog.completed_units_json = json.dumps(completed)

    # Advance pointer to next incomplete unit
    ordered = list(UNIT_XP_MAP.keys())
    next_unit = next((u for u in ordered if u not in completed), ordered[-1])
    prog.current_unit_id = next_unit
    prog.current_step = "Story"

    # Issue certificate server-side once all 12 units are completed
    cert_issued = False
    if len(completed) >= len(UNIT_XP_MAP) and not current_user.certificate:
        now = datetime.now(timezone.utc)
        cert_code = _generate_cert_code(current_user.id, current_user.full_name, now.year)
        cert = Certificate(
            cert_code=cert_code,
            user_id=current_user.id,
            holder_name=current_user.full_name,
            department=current_user.department,
            track_name="Python Basics",
            issued_date=now.strftime("%Y-%m-%d"),
        )
        db.add(cert)
        cert_issued = True

    db.commit()
    db.refresh(current_user)
    return {
        "xp_awarded": xp_awarded,
        "certificate_issued": cert_issued,
        "user": serialize_user(current_user),
    }


@router.post("/complete-challenge")
def complete_challenge(
    payload: CompleteItemRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ch_id = payload.item_id
    if ch_id not in CHALLENGE_XP_MAP:
        raise HTTPException(status_code=400, detail="Unknown challenge ID")

    prog = _ensure_progress(db, current_user)
    solved = json.loads(prog.solved_challenges_json or "[]")
    xp_awarded = 0
    if ch_id not in solved:
        solved.append(ch_id)
        xp_awarded = CHALLENGE_XP_MAP[ch_id]
        prog.xp += xp_awarded
        prog.solved_challenges_json = json.dumps(solved)
        db.commit()
        db.refresh(current_user)

    return {"xp_awarded": xp_awarded, "user": serialize_user(current_user)}


@router.post("/complete-project")
def complete_project(
    payload: CompleteItemRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    proj_id = payload.item_id
    if proj_id not in PROJECT_XP_MAP:
        raise HTTPException(status_code=400, detail="Unknown project ID")

    prog = _ensure_progress(db, current_user)
    completed = json.loads(prog.completed_projects_json or "[]")
    xp_awarded = 0
    if proj_id not in completed:
        completed.append(proj_id)
        xp_awarded = PROJECT_XP_MAP[proj_id]
        prog.xp += xp_awarded
        prog.completed_projects_json = json.dumps(completed)
        db.commit()
        db.refresh(current_user)

    return {"xp_awarded": xp_awarded, "user": serialize_user(current_user)}


@router.patch("/profile")
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    name = payload.full_name.strip()
    current_user.full_name = name
    if current_user.certificate:
        current_user.certificate.holder_name = name
    db.commit()
    db.refresh(current_user)
    return {"user": serialize_user(current_user)}
