import motor.motor_asyncio
from app.config import settings

client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGO_DETAILS, serverSelectionTimeoutMS=2000)
db = client[settings.DATABASE_NAME]

logs_collection = db.get_collection("activity_logs")
files_collection = db.get_collection("uploaded_files")
quiz_collection = db.get_collection("quiz_performances")
services_collection = db.get_collection("academy_services")
subjects_collection = db.get_collection("syllabus_subjects")
questions_collection = db.get_collection("suggested_questions")
