"""
PDF to PNG conversion helpers.
"""
import asyncio
from pathlib import Path
from typing import Dict, List


async def convert_pdf_to_png(pdf_path: Path, output_dir: Path) -> Dict[str, object]:
    """
    Convert a PDF into PNG images (one per page).

    Returns a dict so callers can inspect errors without raising.
    """
    output_dir.mkdir(parents=True, exist_ok=True)
    result: Dict[str, object] = {"images": [], "page_count": 0, "errors": []}

    try:
        from pdf2image import convert_from_path  # type: ignore
    except Exception as exc:  # pragma: no cover - optional dependency
        result["errors"] = [f"pdf2image not available: {exc}"]
        return result

    def _convert() -> List[str]:
        images = convert_from_path(str(pdf_path))
        saved_paths: List[str] = []
        for index, image in enumerate(images, start=1):
            out_path = output_dir / f"{pdf_path.stem}_page_{index}.png"
            image.save(out_path, "PNG")
            saved_paths.append(str(out_path))
        return saved_paths

    try:
        saved = await asyncio.to_thread(_convert)
        result["images"] = saved
        result["page_count"] = len(saved)
    except Exception as exc:
        result["errors"] = [f"Failed to convert PDF: {exc}"]

    return result

