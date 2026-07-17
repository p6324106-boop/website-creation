from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+asyncpg://postgres:2007@localhost:5432/prathi_db"
    APP_NAME: str = "Prathi Stay – Hotel Booking API"
    CORS_ORIGINS: list[str] = ["http://localhost:5031", "http://127.0.0.1:5031"]
    JWT_SECRET: str = "prathi-stay-production-secret-change-me"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440  # 24 hours

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()

