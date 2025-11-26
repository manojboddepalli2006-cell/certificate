"""
Tamper detection heuristics and heatmap metadata generation.
"""
import asyncio
import json
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List


async def analyze(image_paths: List[str], heatmap_output: Path) -> Dict[str, Any]:
    """Produce a lightweight tamper analysis with heatmap metadata."""
    result: Dict[str, Any] = {
        "tamper_detected": False,
        "tamper_score": 0.0,
        "suspicious_regions": [],
        "heatmap_metadata": {},
        "errors": [],
    }

    if not image_paths:
        result["errors"] = ["No images available for tamper detection"]
        result["heatmap_metadata"] = await _write_heatmap_metadata(heatmap_output, result)
        return result

    try:
        from PIL import Image, ImageStat  # type: ignore
    except Exception as exc:  # pragma: no cover - optional dependency
        result["errors"] = [f"Pillow not available: {exc}"]
        result["heatmap_metadata"] = await _write_heatmap_metadata(heatmap_output, result)
        return result

    def _score_image(path: str, page: int) -> Dict[str, Any]:
        image = Image.open(path).convert("L")
        stat = ImageStat.Stat(image)
        variance = float(stat.var[0]) if stat.var else 0.0
        brightness = float(stat.mean[0]) if stat.mean else 0.0
        return {"page": page, "variance": variance, "brightness": brightness, "image_path": path}

    page_stats: List[Dict[str, Any]] = []
    for idx, path in enumerate(image_paths, start=1):
        try:
            stat = await asyncio.to_thread(_score_image, path, idx)
            page_stats.append(stat)
        except Exception as exc:
            result["errors"].append(f"Tamper analysis failed for {path}: {exc}")

    suspicious_regions = [
        {
            "page": stat["page"],
            "score": round(stat["variance"], 2),
            "indicator": "variance",
            "notes": "Unusually high variance detected",
        }
        for stat in page_stats
        if stat["variance"] > 5000
    ]

    tamper_score = min(1.0, len(suspicious_regions) / max(1, len(page_stats)))
    result["tamper_score"] = round(tamper_score, 3)
    result["tamper_detected"] = tamper_score >= 0.3
    result["suspicious_regions"] = suspicious_regions
    result["heatmap_metadata"] = await _write_heatmap_metadata(heatmap_output, result, page_stats)

    return result


async def _write_heatmap_metadata(heatmap_output: Path, result: Dict[str, Any], stats: List[Dict[str, Any]] = None):
    metadata = {
        "generated_at": datetime.utcnow().isoformat(),
        "path": str(heatmap_output),
        "tamper_detected": result["tamper_detected"],
        "tamper_score": result["tamper_score"],
        "suspicious_regions": result.get("suspicious_regions", []),
        "stats_available": bool(stats),
    }
    try:
        heatmap_output.parent.mkdir(parents=True, exist_ok=True)
        payload = {**metadata, "page_stats": stats or []}
        heatmap_output.write_text(json.dumps(payload, indent=2))
    except Exception as exc:
        result["errors"].append(f"Failed to write heatmap metadata: {exc}")
    return metadata

