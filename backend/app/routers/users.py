from fastapi import APIRouter, HTTPException, Depends
from app.database import get_database
from app.models.user import User
from typing import List
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.post("/register", response_model=dict)
async def register_user(email: str, username: str, password: str, full_name: str = None):
    """Register a new user"""
    try:
        # TODO: Hash password using bcrypt
        # TODO: Check if user already exists
        
        db = get_database()
        user_data = {
            "email": email,
            "username": username,
            "hashed_password": password,  # TODO: Hash this
            "full_name": full_name,
            "is_active": True,
            "is_admin": False,
            "created_at": datetime.utcnow()
        }
        
        result = await db.users.insert_one(user_data)
        user_data["_id"] = str(result.inserted_id)
        user_data.pop("hashed_password", None)  # Don't return password
        
        return {
            "message": "User registered successfully",
            "user_id": str(result.inserted_id)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{user_id}", response_model=dict)
async def get_user(user_id: str):
    """Get user by ID"""
    db = get_database()
    try:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid user ID")
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["_id"] = str(user["_id"])
    user.pop("hashed_password", None)
    return user

@router.get("/", response_model=List[dict])
async def list_users(skip: int = 0, limit: int = 100):
    """List all users"""
    db = get_database()
    cursor = db.users.find().skip(skip).limit(limit)
    users = await cursor.to_list(length=limit)
    for user in users:
        user["_id"] = str(user["_id"])
        user.pop("hashed_password", None)
    return users

