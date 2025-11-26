from fastapi import APIRouter, HTTPException
from app.database import get_database
from app.models.metadata_result import MetadataResult
from typing import List
from datetime import datetime

router = APIRouter()

@router.post("/parse/{certificate_id}", response_model=dict)
async def parse_metadata(certificate_id: str):
    """Parse PDF metadata and XMP data"""
    try:
        # TODO: Implement PDF metadata extraction using PyPDF2 or pdfplumber
        # TODO: Extract XMP metadata
        # TODO: Check for digital signatures
        
        db = get_database()
        metadata_data = {
            "certificate_id": certificate_id,
            "pdf_info": {},
            "xmp_metadata": {},
            "has_signatures": False,
            "signature_count": 0,
            "is_encrypted": False,
            "created_at": datetime.utcnow()
        }
        
        result = await db.metadata_results.insert_one(metadata_data)
        metadata_data["_id"] = str(result.inserted_id)
        
        return {
            "message": "Metadata parsing completed",
            "metadata_result_id": str(result.inserted_id),
            "certificate_id": certificate_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{certificate_id}", response_model=dict)
async def get_metadata(certificate_id: str):
    """Get metadata for a certificate"""
    db = get_database()
    metadata = await db.metadata_results.find_one({"certificate_id": certificate_id})
    if not metadata:
        raise HTTPException(status_code=404, detail="Metadata not found")
    metadata["_id"] = str(metadata["_id"])
    return metadata

