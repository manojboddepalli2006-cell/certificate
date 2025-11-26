import asyncio
from datetime import datetime
from typing import Any, Dict, List
from uuid import uuid4

from bson import ObjectId
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.encoders import jsonable_encoder

from app.services import (
    authenticity_service,
    metadata_service,
    ocr_service,
    pdf_to_png,
    qr_service,
    scorer,
    tamper_service,
)
from app.db import fetch_full_certificate, insert_document
from storage import LocalStorageAdapter

router = APIRouter(tags=["certificate"])

storage_adapter = LocalStorageAdapter()
storage_adapter.ensure_subdir("uploads")
storage_adapter.ensure_subdir("images")
storage_adapter.ensure_subdir("heatmaps")


def _flatten_errors(*components: Dict[str, Any]) -> List[str]:
    errors: List[str] = []
    for component in components:
        for err in component.get("errors", []):
            if err:
                errors.append(err)
    return errors


@router.post("/upload", response_model=dict)
async def upload_and_verify_certificate(file: UploadFile = File(...)):
    """Accept a PDF, run all verification steps, persist evidence, and return a verdict."""
    if file.content_type not in {"application/pdf", "application/octet-stream"}:
        raise HTTPException(status_code=400, detail="Only PDF uploads are supported")

    certificate_uuid = uuid4().hex
    pdf_bytes = await file.read()
    pdf_path = storage_adapter.save_certificate_pdf(certificate_uuid, file.filename, pdf_bytes)

    image_output_dir = storage_adapter.ensure_subdir("images", certificate_uuid)
    conversion_result = await pdf_to_png.convert_pdf_to_png(pdf_path, image_output_dir)
    image_paths = conversion_result.get("images", [])

    ocr_result, metadata_result, qr_result, tamper_result = await asyncio.gather(
        ocr_service.run_ocr(image_paths),
        metadata_service.extract_metadata(pdf_path),
        qr_service.analyze_qr_codes(image_paths),
        tamper_service.analyze(image_paths, storage_adapter.absolute("heatmaps", f"{certificate_uuid}.json")),
    )

    authenticity_result = await authenticity_service.evaluate(metadata_result, qr_result)
    trust_score = await scorer.calculate_score(
        ocr_result,
        metadata_result,
        qr_result,
        authenticity_result,
        tamper_result,
    )

    pipeline_errors = _flatten_errors(
        conversion_result,
        ocr_result,
        metadata_result,
        qr_result,
        tamper_result,
        authenticity_result,
    )
    status = "completed" if not pipeline_errors else "completed_with_warnings"

    certificate_oid = ObjectId()
    certificate_id = str(certificate_oid)
    timestamp = datetime.utcnow().isoformat()

    certificate_doc = {
        "_id": certificate_oid,
        "certificate_id": certificate_id,
        "filename": file.filename,
        "file_size": len(pdf_bytes),
        "file_path": str(pdf_path),
        "uploaded_at": timestamp,
        "status": status,
        "verdict": trust_score["verdict"],
        "trust_score": trust_score["score"],
        "conversion": conversion_result,
        "image_paths": image_paths,
        "pipeline_errors": pipeline_errors,
    }

    await insert_document("certificates", certificate_doc)
    await insert_document("ocr_results", {**ocr_result, "certificate_id": certificate_id, "created_at": timestamp})
    await insert_document(
        "metadata_results",
        {**metadata_result, "certificate_id": certificate_id, "created_at": timestamp},
    )
    await insert_document("qr_results", {**qr_result, "certificate_id": certificate_id, "created_at": timestamp})
    await insert_document("tamper_analysis", {**tamper_result, "certificate_id": certificate_id, "created_at": timestamp})
    await insert_document(
        "authenticity_checks", {**authenticity_result, "certificate_id": certificate_id, "created_at": timestamp}
    )
    await insert_document("trust_scores", {**trust_score, "certificate_id": certificate_id, "created_at": timestamp})

    response_payload = {
        "certificate_id": certificate_id,
        "filename": file.filename,
        "file_size": len(pdf_bytes),
        "status": status,
        "verdict": trust_score["verdict"],
        "trust_score": trust_score,
        "conversion": conversion_result,
        "ocr": ocr_result,
        "metadata": metadata_result,
        "qr": qr_result,
        "authenticity": authenticity_result,
        "tamper": tamper_result,
        "pipeline_errors": pipeline_errors,
        "stored_at": timestamp,
    }

    return jsonable_encoder(response_payload)


@router.get("/certificate/{certificate_id}", response_model=dict)
async def get_certificate(certificate_id: str):
    """Return the fully aggregated verification record from MongoDB."""
    record = await fetch_full_certificate(certificate_id)
    return jsonable_encoder(record)
