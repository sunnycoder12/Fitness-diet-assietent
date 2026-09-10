import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings:
    PROJECT_NAME: str = "FitGenie AI"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "fitgenie-super-secret-key-change-in-production-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/fitgenie.db")
    
    # AI Settings
    USE_MOCK_AI: bool = os.getenv("USE_MOCK_AI", "true").lower() in ("true", "1", "yes")
    AI_API_KEY: str = os.getenv("AI_API_KEY", "")
    AI_API_KEY_SECONDARY: str = os.getenv("AI_API_KEY_SECONDARY", "")
    AI_MODEL: str = os.getenv("AI_MODEL", "gpt-4o-mini")
    AI_BASE_URL: str = os.getenv("AI_BASE_URL", "https://api.openai.com/v1")

    def get_api_keys(self) -> list:
        keys = []
        if self.AI_API_KEY and self.AI_API_KEY.strip():
            keys.append(self.AI_API_KEY.strip())
        if self.AI_API_KEY_SECONDARY and self.AI_API_KEY_SECONDARY.strip():
            k2 = self.AI_API_KEY_SECONDARY.strip()
            if k2 not in keys:
                keys.append(k2)
        return keys
    
    # Reports
    REPORTS_DIR: Path = BASE_DIR / "reports"
    
    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "*"
    ]

settings = Settings()
settings.REPORTS_DIR.mkdir(parents=True, exist_ok=True)
