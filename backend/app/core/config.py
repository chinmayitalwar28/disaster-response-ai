import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Central app settings, read from environment variables (.env).

    Every AI/DB provider key is optional — the app falls back to deterministic
    mock logic wherever a key is missing, so the whole platform runs end to end
    with zero external services configured.
    """

    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./genrescue.db")

    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "dev-only-secret-do-not-use-in-prod")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
    HUGGINGFACE_API_KEY: str = os.getenv("HUGGINGFACE_API_KEY", "")

    FRONTEND_ORIGIN: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

    @property
    def has_ai_provider(self) -> bool:
        return bool(self.OPENAI_API_KEY or self.GEMINI_API_KEY or self.ANTHROPIC_API_KEY)


settings = Settings()
