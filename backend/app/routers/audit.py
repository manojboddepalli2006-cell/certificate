from fastapi import APIRouter, HTTPException, Request
from app.database import get_database
from app.models.audit_log import AuditLog
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.post("/log", response_model=dict)
async def create_audit_log(
    action: str,
    resource_type: str,
    resource_id: Optional[str] = None,
    details: Optional[dict] = None,
    request: Request = None
):
    """Create an audit log entry"""
    try:
        db = get_database()
        audit_data = {
            "action": action,
            "resource_type": resource_type,
            "resource_id": resource_id,
            "ip_address": request.client.host if request else None,
            "user_agent": request.headers.get("user-agent") if request else None,
            "details": details or {},
            "timestamp": datetime.utcnow()
        }
        
        result = await db.audit_logs.insert_one(audit_data)
        audit_data["_id"] = str(result.inserted_id)
        
        return {
            "message": "Audit log created",
            "audit_log_id": str(result.inserted_id)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/", response_model=List[dict])
async def list_audit_logs(
    skip: int = 0,
    limit: int = 100,
    action: Optional[str] = None,
    resource_type: Optional[str] = None
):
    """List audit logs with optional filters"""
    db = get_database()
    query = {}
    if action:
        query["action"] = action
    if resource_type:
        query["resource_type"] = resource_type
    
    cursor = db.audit_logs.find(query).sort("timestamp", -1).skip(skip).limit(limit)
    logs = await cursor.to_list(length=limit)
    for log in logs:
        log["_id"] = str(log["_id"])
    return logs

@router.get("/{audit_log_id}", response_model=dict)
async def get_audit_log(audit_log_id: str):
    """Get audit log by ID"""
    db = get_database()
    try:
        log = await db.audit_logs.find_one({"_id": ObjectId(audit_log_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid audit log ID")
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    log["_id"] = str(log["_id"])
    return log

