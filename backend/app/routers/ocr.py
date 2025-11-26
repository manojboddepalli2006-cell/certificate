from fastapi import APIRouter, HTTPException
from app.database import get_database
from app.models.ocr_result import OCRResult
from typing import List
from datetime import datetime

router = APIRouter()

@router.post("/extract/{certificate_id}", response_model=dict)
async def extract_ocr(certificate_id: str):
    """Extract text from certificate using OCR"""
    try:
        # TODO: Implement OCR extraction using Tesseract or similar
        # TODO: Process PNG images from PDF conversion
        
        db = get_database()
        ocr_data = {
            "certificate_id": certificate_id,
            "page_number": 1,
            "extracted_text": "",
            "confidence_score": 0.0,
            "processing_time": 0.0,
            "created_at": datetime.utcnow()
        }
        
        result = await db.ocr_results.insert_one(ocr_data)
        ocr_data["_id"] = str(result.inserted_id)
        
        return {
            "message": "OCR extraction completed",
            "ocr_result_id": str(result.inserted_id),
            "certificate_id": certificate_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{certificate_id}", response_model=dict)
async def get_ocr_results(certificate_id: str):
    """Get OCR results for a certificate"""
    db = get_database()
    ocr_results = await db.ocr_results.find({"certificate_id": certificate_id}).to_list(length=None)
    for result in ocr_results:
        result["_id"] = str(result["_id"])
    return {"certificate_id": certificate_id, "results": ocr_results}

