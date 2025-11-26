"""
Flexible MongoDB document schemas for the Certificate Authenticity pipeline.
"""
from datetime import datetime
from typing import Any, Dict, List, Optional

from bson import ObjectId
from pydantic import BaseModel, ConfigDict, Field


class PyObjectId(ObjectId):
    """Adapter so ObjectId works nicely with Pydantic."""

    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, value):
        if isinstance(value, ObjectId):
            return value
        if not ObjectId.is_valid(value):
            raise ValueError("Invalid ObjectId")
        return ObjectId(value)


class MongoDocument(BaseModel):
    """Base class for all flexible MongoDB documents."""

    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        extra="allow",
        json_encoders={ObjectId: str, datetime: lambda v: v.isoformat() if isinstance(v, datetime) else v},
    )


class CertificateDocument(MongoDocument):
    file_path: Optional[str] = None
    uploaded_at: Optional[datetime] = None
    status: Optional[str] = "pending"


class OCRResultDocument(MongoDocument):
    certificate_id: str
    extracted_text: Optional[str] = None
    fields: List[Dict[str, Any]] = Field(default_factory=list)
    confidence: float = 0.0


class MetadataResultDocument(MongoDocument):
    certificate_id: str
    xmp: Dict[str, Any] = Field(default_factory=dict)
    pdf_info: Dict[str, Any] = Field(default_factory=dict)
    flags: List[str] = Field(default_factory=list)


class QRResultDocument(MongoDocument):
    certificate_id: str
    qr_found: bool = False
    qr_payload: Optional[Dict[str, Any]] = None
    qr_status: Optional[str] = None


class TamperAnalysisDocument(MongoDocument):
    certificate_id: str
    tamper_score: float = 0.0
    heatmap_path: Optional[str] = None


class TrustScoreDocument(MongoDocument):
    certificate_id: str
    final_score: float = 0.0
    verdict: str = "unknown"
    explanations: List[Dict[str, Any]] = Field(default_factory=list)


class AuditLogDocument(MongoDocument):
    certificate_id: Optional[str] = None
    action: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

