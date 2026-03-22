from fastapi import APIRouter, HTTPException
from database.mongodb import get_db
from models.user_model import RegisterRequest, LoginRequest, UpdatePasswordRequest, UserResponse
from services.auth_service import hash_password, verify_password, create_access_token
from datetime import datetime, timezone

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse)
async def register(body: RegisterRequest):
    db = get_db()
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    existing = await db.users.find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    user_doc = {
        "email": body.email.lower(),
        "hashed_password": hash_password(body.password),
        "name": body.name.strip(),
        "date_of_birth": body.date_of_birth.strip(),
        "height": body.height.strip(),
        "weight": body.weight.strip() if body.weight else None,
        "gender": body.gender.strip() if body.gender else None,
        "blood_type": body.blood_type.strip() if body.blood_type else None,
        "allergies": body.allergies.strip() if body.allergies else None,
        "created_at": datetime.now(timezone.utc),
    }
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    token = create_access_token(email=body.email.lower(), user_id=user_id)
    return UserResponse(email=body.email.lower(), access_token=token)


@router.post("/login", response_model=UserResponse)
async def login(body: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token(email=user["email"], user_id=str(user["_id"]))
    return UserResponse(email=user["email"], access_token=token)


@router.post("/update-password")
async def update_password(body: UpdatePasswordRequest):
    """Update password for a user by email. Use for password reset or admin updates."""
    db = get_db()
    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    result = await db.users.update_one(
        {"email": body.email.lower()},
        {"$set": {"hashed_password": hash_password(body.new_password)}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found.")
    return {"message": "Password updated successfully."}
