"""
Authenticity checks that combine metadata and QR insights.
"""
from typing import Any, Dict, List


async def evaluate(metadata: Dict[str, Any], qr_result: Dict[str, Any]) -> Dict[str, Any]:
    """Produce an authenticity verdict using lightweight heuristics."""
    errors: List[str] = []
    metadata = metadata or {}
    qr_result = qr_result or {}

    pdf_info = metadata.get("pdf_info", {})
    modification_indicators: List[str] = []
    created = pdf_info.get("creation_date")
    modified = pdf_info.get("modification_date")
    if created and modified and created != modified:
        modification_indicators.append("Creation and modification timestamps differ")
    if metadata.get("is_encrypted"):
        modification_indicators.append("Document is encrypted")

    qr_verified = qr_result.get("verification_status") == "verified"
    has_signatures = metadata.get("has_signatures", False)

    if not has_signatures:
        modification_indicators.append("No digital signatures detected")

    authenticity_score = 0
    if has_signatures:
        authenticity_score += 40
    if not modification_indicators or modification_indicators == ["No digital signatures detected"]:
        authenticity_score += 30
    if qr_verified:
        authenticity_score += 30

    if authenticity_score >= 80:
        status = "authentic"
    elif authenticity_score >= 50:
        status = "suspicious"
    else:
        status = "tampered"

    return {
        "has_signatures": has_signatures,
        "signature_fields": metadata.get("signature_fields", []),
        "qr_verified": qr_verified,
        "modification_detected": len(modification_indicators) > 1,
        "modification_indicators": modification_indicators,
        "authenticity_score": authenticity_score,
        "status": status,
        "errors": errors,
    }

