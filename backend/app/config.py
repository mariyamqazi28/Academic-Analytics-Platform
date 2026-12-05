import os

class Settings:
    MONGO_DETAILS: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "edu_tutor_db"
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
    CHROMA_PERSIST_DIR: str = "./chroma_db"
    UPLOAD_DIR: str = "./uploads"

settings = Settings()
os.environ["GOOGLE_API_KEY"] = settings.GOOGLE_API_KEY
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
import os
