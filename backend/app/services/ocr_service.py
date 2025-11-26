"""
OCR extraction service built on top of Tesseract.
"""
import asyncio
from typing import Any, Dict, List


async def run_ocr(image_paths: List[str], language: str = "eng") -> Dict[str, Any]:
    """
    Run OCR on every PNG page and aggregate the results.

    Returns a dict with per-page entries, the average confidence,
    and any errors encountered during processing.
    """
    result: Dict[str, Any] = {"pages": [], "average_confidence": 0.0, "errors": []}

    if not image_paths:
        result["errors"] = ["No images available for OCR"]
        return result

    try:
        import pytesseract  # type: ignore
        from pytesseract import Output  # type: ignore
        from PIL import Image  # type: ignore
    except Exception as exc:  # pragma: no cover - optional dependencies
        result["errors"] = [f"pytesseract not available: {exc}"]
        return result

    async def process_page(page_number: int, path: str) -> Dict[str, Any]:
        def _run() -> Dict[str, Any]:
            image = Image.open(path)
            text = pytesseract.image_to_string(image, lang=language)
            data = pytesseract.image_to_data(image, lang=language, output_type=Output.DICT)
            confidences: List[float] = []
            for raw in data.get("conf", []):
                try:
                    value = float(raw)
                except (ValueError, TypeError):
                    continue
                if value >= 0:
                    confidences.append(value)
            confidence = sum(confidences) / len(confidences) if confidences else 0.0
            return {
                "page": page_number,
                "image_path": path,
                "text": text.strip(),
                "confidence": round(confidence, 4),
                "language": language,
            }

        return await asyncio.to_thread(_run)

    pages: List[Dict[str, Any]] = []
    for index, path in enumerate(image_paths, start=1):
        try:
            page_result = await process_page(index, path)
            pages.append(page_result)
        except Exception as exc:
            result["errors"].append(f"OCR failed for {path}: {exc}")

    if pages:
        avg_conf = sum(page["confidence"] for page in pages) / len(pages)
        result["average_confidence"] = round(avg_conf, 4)
    result["pages"] = pages

    return result

