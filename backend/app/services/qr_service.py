"""
QR detection and verification helpers.
"""
import asyncio
from typing import Any, Dict, List


async def analyze_qr_codes(image_paths: List[str]) -> Dict[str, Any]:
    """Detect and verify QR codes for all supplied images."""
    result: Dict[str, Any] = {"codes": [], "qr_codes_found": 0, "verification_status": "not_found", "errors": []}

    if not image_paths:
        result["errors"] = ["No images available for QR detection"]
        return result

    try:
        from PIL import Image  # type: ignore
        from pyzbar.pyzbar import decode  # type: ignore
    except Exception as exc:  # pragma: no cover - optional dependency
        result["errors"] = [f"pyzbar not available: {exc}"]
        return result

    def _decode(path: str, page: int) -> List[Dict[str, Any]]:
        detections = decode(Image.open(path))
        payloads: List[Dict[str, Any]] = []
        for detection in detections:
            data = detection.data.decode("utf-8", errors="ignore")
            payloads.append(
                {
                    "page": page,
                    "data": data,
                    "type": detection.type,
                    "rect": {
                        "x": detection.rect.left,
                        "y": detection.rect.top,
                        "width": detection.rect.width,
                        "height": detection.rect.height,
                    },
                    "verification": verify_payload(data),
                }
            )
        return payloads

    codes: List[Dict[str, Any]] = []
    for index, path in enumerate(image_paths, start=1):
        try:
            codes.extend(await asyncio.to_thread(_decode, path, index))
        except Exception as exc:
            result["errors"].append(f"QR detection failed for {path}: {exc}")

    result["codes"] = codes
    result["qr_codes_found"] = len(codes)

    if not codes:
        result["verification_status"] = "not_found"
    else:
        verified = [code for code in codes if code["verification"]["verified"]]
        if len(verified) == len(codes):
            result["verification_status"] = "verified"
        elif verified:
            result["verification_status"] = "partial"
        else:
            result["verification_status"] = "failed"

    return result


def verify_payload(payload: str) -> Dict[str, Any]:
    """Very lightweight QR verification placeholder."""
    is_url = payload.startswith("http://") or payload.startswith("https://")
    checksum_ok = len(payload) > 8
    verified = is_url and checksum_ok

    return {
        "verified": verified,
        "reason": "Valid HTTPS QR payload" if verified else "Unable to verify QR payload",
        "reference": payload[:128],
    }

