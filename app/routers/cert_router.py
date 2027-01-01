from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Certificate

router = APIRouter(prefix="/api/certificates", tags=["certificates"])


@router.get("/verify/{cert_id}")
def verify_certificate(cert_id: str, db: Session = Depends(get_db)):
    clean = cert_id.strip().upper()
    if clean in {"LC-2027-PY-SAMPLE", "LC-2026-PY-SAMPLE"}:
        return {
            "valid": True,
            "sample": True,
            "cert_code": clean,
            "holder_name": "Sample Learner",
            "department": "Any Department",
            "track_name": "Python Basics",
            "issued_date": "2027-01-01",
        }

    cert = db.query(Certificate).filter(Certificate.cert_code == clean).first()
    if not cert:
        return {"valid": False, "cert_code": clean}

    return {
        "valid": True,
        "sample": False,
        "cert_code": cert.cert_code,
        "holder_name": cert.holder_name,
        "department": cert.department,
        "track_name": cert.track_name,
        "issued_date": cert.issued_date,
    }
