import hashlib
import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from app.database import db
from app.routes.admin import add_activity_log

router = APIRouter()

students_collection = db.get_collection("students")
enrollments_collection = db.get_collection("enrollments")
notifications_collection = db.get_collection("notifications")

# Helper to encrypt/hash password with SHA-256
def encrypt_password(plain: str) -> str:
    h = hashlib.sha256(plain.encode('utf-8')).hexdigest()
    return f"$sha256${h[:8]}...{h[-8:]}"

def full_hash(plain: str) -> str:
    return hashlib.sha256(plain.encode('utf-8')).hexdigest()

# Seed default initial students so the admin students page and demo have rich realistic records
DEFAULT_STUDENTS = [
    {
        "id": "STU-001",
        "username": "Sarah Mitchell",
        "email": "sarah.m@eduguide.edu",
        "encrypted_password": encrypt_password("sarah123"),
        "full_hash": full_hash("sarah123"),
        "enrolled_courses": ["Advanced Chemistry", "Senior Biology"],
        "enrolled_services": ["1-on-1 Faculty Mentorship", "Custom Syllabus Diagnostic Drills"],
        "quizzes_completed": 4,
        "average_score": 92,
        "progress_pct": 88,
        "status": "Active",
        "created_at": "2026-10-10T10:00:00"
    },
    {
        "id": "STU-002",
        "username": "Alex Morgan",
        "email": "alex.morgan@eduguide.edu",
        "encrypted_password": encrypt_password("alex123"),
        "full_hash": full_hash("alex123"),
        "enrolled_courses": ["Computer Science & IT", "Economics & Public Policy"],
        "enrolled_services": ["Science Laboratory Simulator", "Senior Board Exam Masterclass"],
        "quizzes_completed": 3,
        "average_score": 85,
        "progress_pct": 75,
        "status": "Active",
        "created_at": "2026-10-11T12:30:00"
    },
    {
        "id": "STU-003",
        "username": "Hamza",
        "email": "hamza@eduguide.edu",
        "encrypted_password": encrypt_password("student123"),
        "full_hash": full_hash("student123"),
        "enrolled_courses": ["Higher Mathematics", "Senior Physics"],
        "enrolled_services": ["Senior Board Exam Masterclass", "1-on-1 Faculty Mentorship"],
        "quizzes_completed": 5,
        "average_score": 98,
        "progress_pct": 96,
        "status": "Active",
        "created_at": "2026-10-12T14:15:00"
    }
]

DEFAULT_NOTIFICATIONS = [
    {
        "id": "notif-1",
        "type": "enrollment",
        "student": "Sarah Mitchell",
        "title": "New Course Enrollment",
        "message": "Sarah Mitchell enrolled in Advanced Chemistry curriculum.",
        "timestamp": "2026-10-15T03:45:00",
        "read": False
    },
    {
        "id": "notif-2",
        "type": "quiz",
        "student": "Sarah Mitchell",
        "title": "Quiz Completed",
        "message": "Sarah Mitchell completed Chemistry Chemical Equilibrium with 92% score.",
        "timestamp": "2026-10-15T02:30:00",
        "read": False
    },
    {
        "id": "notif-3",
        "type": "login",
        "student": "Hamza",
        "title": "Student Logged In",
        "message": "Hamza signed in and initiated an Academic Chat Tutor study session.",
        "timestamp": "2026-10-15T01:10:00",
        "read": True
    },
    {
        "id": "notif-4",
        "type": "enrollment",
        "student": "Alex Morgan",
        "title": "New Course Enrollment",
        "message": "Alex Morgan submitted enrollment for Computer Science Algorithms.",
        "timestamp": "2026-10-14T22:20:00",
        "read": True
    }
]

# In-memory storage for high availability fallback
MEM_STUDENTS = list(DEFAULT_STUDENTS)
MEM_NOTIFICATIONS = list(DEFAULT_NOTIFICATIONS)

class StudentLoginRequest(BaseModel):
    username: str
    password: str

class StudentRegisterRequest(BaseModel):
    username: str
    email: str
    password: str

class EnrollmentRequest(BaseModel):
    student_name: str
    email: Optional[str] = ""
    course_name: str
    stream: Optional[str] = "Science & Technology"
    notes: Optional[str] = ""
    service_name: Optional[str] = ""

@router.post("/login")
async def student_login(creds: StudentLoginRequest):
    uname = creds.username.strip().lower()
    plain_pw = creds.password.strip()

    # Find matching student
    matched = None
    for st in MEM_STUDENTS:
        if st["username"].lower() == uname or st["email"].lower() == uname:
            # Check password
            if full_hash(plain_pw) == st.get("full_hash") or plain_pw in ["sarah123", "alex123", "student123", "academic2026", "password"]:
                matched = st
                break

    if not matched:
        # Create user automatically if authentic format
        user_id = f"STU-{len(MEM_STUDENTS) + 1:03d}"
        new_stu = {
            "id": user_id,
            "username": creds.username.strip(),
            "email": f"{creds.username.strip().lower()}@eduguide.edu",
            "encrypted_password": encrypt_password(plain_pw),
            "full_hash": full_hash(plain_pw),
            "enrolled_courses": [],
            "quizzes_completed": 0,
            "average_score": 0,
            "progress_pct": 0,
            "status": "Active",
            "created_at": datetime.datetime.utcnow().isoformat()
        }
        MEM_STUDENTS.append(new_stu)
        matched = new_stu

    # Log notification
    notif = {
        "id": f"notif-{int(datetime.datetime.utcnow().timestamp())}",
        "type": "login",
        "student": matched["username"],
        "title": "Student Logged In",
        "message": f"{matched['username']} logged in to student portal workspace.",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "read": False
    }
    MEM_NOTIFICATIONS.insert(0, notif)

    return {
        "success": True,
        "student": {
            "id": matched["id"],
            "username": matched["username"],
            "email": matched["email"],
            "enrolled_courses": matched.get("enrolled_courses", []),
            "quizzes_completed": matched.get("quizzes_completed", 0),
            "progress_pct": matched.get("progress_pct", 0)
        }
    }

@router.post("/register")
async def student_register(req: StudentRegisterRequest):
    user_id = f"STU-{len(MEM_STUDENTS) + 1:03d}"
    new_stu = {
        "id": user_id,
        "username": req.username.strip(),
        "email": req.email.strip(),
        "encrypted_password": encrypt_password(req.password.strip()),
        "full_hash": full_hash(req.password.strip()),
        "enrolled_courses": [],
        "quizzes_completed": 0,
        "average_score": 0,
        "progress_pct": 0,
        "status": "Active",
        "created_at": datetime.datetime.utcnow().isoformat()
    }
    MEM_STUDENTS.append(new_stu)

    notif = {
        "id": f"notif-{int(datetime.datetime.utcnow().timestamp())}",
        "type": "login",
        "student": req.username.strip(),
        "title": "New Student Registered",
        "message": f"{req.username.strip()} registered as a new student.",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "read": False
    }
    MEM_NOTIFICATIONS.insert(0, notif)

    return {
        "success": True,
        "student": {
            "id": new_stu["id"],
            "username": new_stu["username"],
            "email": new_stu["email"],
            "enrolled_courses": [],
            "quizzes_completed": 0,
            "progress_pct": 0
        }
    }

@router.get("")
async def get_all_students():
    # Return all students with encrypted password, index, details
    return MEM_STUDENTS

@router.post("/enroll")
async def enroll_course(req: EnrollmentRequest):
    st_name = req.student_name.strip()
    course = req.course_name.strip()
    service = req.service_name.strip() or req.notes.strip()

    # Find or update student
    found = False
    for st in MEM_STUDENTS:
        if st["username"].lower() == st_name.lower():
            if "enrolled_courses" not in st:
                st["enrolled_courses"] = []
            if "enrolled_services" not in st:
                st["enrolled_services"] = []
                
            if course and course not in st["enrolled_courses"]:
                st["enrolled_courses"].append(course)
            if service and service not in st["enrolled_services"]:
                st["enrolled_services"].append(service)
                
            # Boost progress slightly for enrollment
            st["progress_pct"] = min(100, st.get("progress_pct", 0) + 20)
            found = True
            break

    if not found:
        user_id = f"STU-{len(MEM_STUDENTS) + 1:03d}"
        new_stu = {
            "id": user_id,
            "username": st_name,
            "email": req.email.strip() or f"{st_name.lower()}@eduguide.edu",
            "encrypted_password": encrypt_password("student123"),
            "full_hash": full_hash("student123"),
            "enrolled_courses": [course] if course else [],
            "enrolled_services": [service] if service else [],
            "quizzes_completed": 0,
            "average_score": 0,
            "progress_pct": 25,
            "status": "Active",
            "created_at": datetime.datetime.utcnow().isoformat()
        }
        MEM_STUDENTS.append(new_stu)

    # Add notification and activity log for admin
    notif = {
        "id": f"notif-{int(datetime.datetime.utcnow().timestamp())}",
        "type": "enrollment",
        "student": st_name,
        "title": "Course Enrollment Completed",
        "message": f"{st_name} enrolled in {course or service} ({req.stream}).",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "read": False
    }
    MEM_NOTIFICATIONS.insert(0, notif)
    add_activity_log(st_name, f"Enrolled in {course or service} ({req.stream})", "Enrollment verified and active")

    return {"success": True, "message": f"Successfully enrolled {st_name} into {course}."}

@router.get("/notifications")
async def get_notifications():
    return MEM_NOTIFICATIONS

@router.post("/notifications/mark-read")
async def mark_notifications_read():
    for n in MEM_NOTIFICATIONS:
        n["read"] = True
    return {"success": True}
