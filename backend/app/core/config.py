from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    gemini_api_key: str
    stockfish_path: str | None = None
    api_key: str | None = None
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()

