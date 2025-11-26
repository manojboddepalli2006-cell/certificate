"""
Trust score aggregation logic.
"""
from typing import Any, Dict, List


async def calculate_score(
    ocr: Dict[str, Any],
    metadata: Dict[str, Any],
    qr: Dict[str, Any],
    authenticity: Dict[str, Any],
    tamper: Dict[str, Any],
) -> Dict[str, Any]:
    """Combine all component scores into a final verdict."""
    component_scores: Dict[str, float] = {}
    explanations: List[Dict[str, Any]] = []

    ocr_score = min(100.0, float(ocr.get("average_confidence", 0.0)))
    component_scores["ocr"] = round(ocr_score, 2)
    explanations.append(
        {"component": "OCR", "score": round(ocr_score, 2), "reason": f"Avg confidence {ocr_score:.1f}%"}
    )

    metadata_score = 100.0 if metadata.get("has_signatures") else (70.0 if metadata.get("page_count") else 40.0)
    component_scores["metadata"] = metadata_score
    explanations.append(
        {
            "component": "Metadata",
            "score": metadata_score,
            "reason": "Digital signatures detected" if metadata.get("has_signatures") else "No signatures found",
        }
    )

    qr_status = qr.get("verification_status")
    qr_score = 100.0 if qr_status == "verified" else 60.0 if qr_status == "partial" else 20.0 if qr.get("codes") else 0.0
    component_scores["qr"] = qr_score
    explanations.append({"component": "QR", "score": qr_score, "reason": f"Status: {qr_status}"})

    tamper_score = max(0.0, 100.0 - float(tamper.get("tamper_score", 0.0)) * 100.0)
    component_scores["tamper"] = round(tamper_score, 2)
    explanations.append(
        {
            "component": "Tamper",
            "score": round(tamper_score, 2),
            "reason": "Minimal anomalies detected"
            if not tamper.get("tamper_detected")
            else "Suspicious regions identified",
        }
    )

    authenticity_score = float(authenticity.get("authenticity_score", 0.0))
    component_scores["authenticity"] = authenticity_score
    explanations.append(
        {
            "component": "Authenticity",
            "score": authenticity_score,
            "reason": f"Status: {authenticity.get('status', 'unknown')}",
        }
    )

    weights = {"ocr": 0.2, "metadata": 0.2, "qr": 0.2, "tamper": 0.2, "authenticity": 0.2}
    overall = sum(component_scores[key] * weights[key] for key in component_scores)

    if overall >= 80:
        verdict = "authentic"
    elif overall >= 55:
        verdict = "suspicious"
    else:
        verdict = "tampered"

    return {
        "score": round(overall, 2),
        "verdict": verdict,
        "component_scores": component_scores,
        "explanations": explanations,
        "errors": [],
    }

