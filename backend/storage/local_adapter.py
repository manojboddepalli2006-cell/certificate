"""
Local filesystem storage adapter.

All files are persisted under a single root directory (default: <project>/storage).
"""
from pathlib import Path
from typing import Optional, Union


class LocalStorageAdapter:
    """Utility class that manages local filesystem persistence."""

    def __init__(self, root: Optional[Union[str, Path]] = None):
        if root is None:
            root = Path(__file__).resolve().parents[2] / "storage"
        self.root = Path(root)
        self.root.mkdir(parents=True, exist_ok=True)

    def ensure_subdir(self, *parts: str) -> Path:
        """Create (if needed) and return a subdirectory under the storage root."""
        path = self.root.joinpath(*parts)
        path.mkdir(parents=True, exist_ok=True)
        return path

    def save_certificate_pdf(self, certificate_id: str, original_name: Optional[str], data: bytes) -> Path:
        """Persist the uploaded PDF for a certificate."""
        safe_name = Path(original_name or f"{certificate_id}.pdf").name
        relative = Path("uploads") / certificate_id / safe_name
        return self.save_bytes(relative, data)

    def save_bytes(self, relative_path: Union[str, Path], data: bytes) -> Path:
        """Persist raw bytes at a path relative to the storage root."""
        path = self.root / Path(relative_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return path

    def absolute(self, *parts: str) -> Path:
        """Return an absolute path inside the storage root."""
        return self.root.joinpath(*parts)

