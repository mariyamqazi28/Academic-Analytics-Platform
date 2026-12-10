import os

class Settings:
    MONGO_DETAILS: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "edu_tutor_db"
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
    CHROMA_PERSIST_DIR: str = "./chroma_db"

settings = Settings()
if settings.GOOGLE_API_KEY:
    os.environ["GOOGLE_API_KEY"] = settings.GOOGLE_API_KEY
