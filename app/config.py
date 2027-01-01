import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    APP_NAME: str = "LogicCraft"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-only-logiccraft-syra-secret-change-in-prod")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", str(60 * 24 * 7)))
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./logiccraft.db")
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "")
    APP_BASE_URL: str = os.getenv("APP_BASE_URL", "http://localhost:8000")
    SMTP_HOST: str = os.getenv("SMTP_HOST", "")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: str = os.getenv("SMTP_USER", "")
    SMTP_PASS: str = os.getenv("SMTP_PASS", "")
    SMTP_FROM: str = os.getenv("SMTP_FROM", "no-reply@syrasolutions.in")
    IS_DEV: bool = os.getenv("LOGICCRAFT_ENV", "dev") != "production"


settings = Settings()
