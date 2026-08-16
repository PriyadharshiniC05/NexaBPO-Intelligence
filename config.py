from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_NAME: str = "nexabpo"
    DB_USER: str = "nexauser"
    DB_PASSWORD: str = "nexapass123"

    SECRET_KEY: str = "change-this-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    APP_NAME: str = "NexaBPO"
    DEBUG: bool = True

    model_config = {"extra": "ignore"}

settings = Settings()
