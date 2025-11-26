"""
PDF metadata and XMP parsing service.
"""
import asyncio
from datetime import datetime
from pathlib import Path
from typing import Any, Dict


async def extract_metadata(pdf_path: Path) -> Dict[str, Any]:
    """Extract document metadata and XMP status."""
    result: Dict[str, Any] = {
        "pdf_info": {},
        "page_count": 0,
        "xmp_present": False,
        "has_signatures": False,
        "signature_fields": [],
        "is_encrypted": False,
        "errors": [],
    }

    try:
        from PyPDF2 import PdfReader  # type: ignore
    except Exception as exc:  # pragma: no cover - optional dependency
        result["errors"] = [f"PyPDF2 unavailable: {exc}"]
        return result

    def _parse_date(value: Any):
        if not value:
            return None
        if isinstance(value, datetime):
            return value.isoformat()
        raw = str(value)
        if raw.startswith("D:"):
            raw = raw[2:]
        try:
            return datetime.strptime(raw[:14], "%Y%m%d%H%M%S").isoformat()
        except Exception:
            return raw

    def _extract() -> Dict[str, Any]:
        reader = PdfReader(str(pdf_path))
        metadata = reader.metadata or {}
        pdf_info = {
            "title": metadata.get("/Title"),
            "author": metadata.get("/Author"),
            "producer": metadata.get("/Producer"),
            "creator": metadata.get("/Creator"),
            "creation_date": _parse_date(metadata.get("/CreationDate")),
            "modification_date": _parse_date(metadata.get("/ModDate")),
        }

        signature_fields = []
        try:
            root = reader.trailer.get("/Root", {})
            acro_form = root.get("/AcroForm")
            if acro_form:
                acro_obj = acro_form.get_object() if hasattr(acro_form, "get_object") else acro_form
                fields = acro_obj.get("/Fields", [])
                for field in fields:
                    resolved = field.get_object() if hasattr(field, "get_object") else field
                    field_name = resolved.get("/T")
                    if field_name and "sig" in str(field_name).lower():
                        signature_fields.append(str(field_name))
        except Exception:
            pass

        return {
            "pdf_info": pdf_info,
            "page_count": len(reader.pages),
            "is_encrypted": reader.is_encrypted,
            "signature_fields": signature_fields,
            "has_signatures": bool(signature_fields),
            "xmp_present": bool(getattr(reader, "xmp_metadata", None)),
        }

    try:
        extracted = await asyncio.to_thread(_extract)
        result.update(extracted)
    except Exception as exc:
        result["errors"] = [f"Failed to parse metadata: {exc}"]

    return result

