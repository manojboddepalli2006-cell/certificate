"""
MongoDB Atlas connection utilities and lightweight helpers.
"""
import os
from typing import Any, Dict, List, Optional

from bson import ObjectId
from fastapi import HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import ConnectionFailure


class MongoClientManager:
    """Holds the global client + database reference."""

    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db_name: str = os.getenv("MONGODB_DATABASE", "certificate_detection")

    @property
    def database(self):
        if not self.client:
            raise HTTPException(status_code=500, detail="Database client is not initialized")
        return self.client[self.db_name]


mongo_manager = MongoClientManager()


async def connect_db() -> None:
    """Connect to MongoDB Atlas (idempotent)."""
    if mongo_manager.client:
        return

    uri = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    try:
        mongo_manager.client = AsyncIOMotorClient(uri)
        await mongo_manager.client.admin.command("ping")
        print(f"✅ Connected to MongoDB database '{mongo_manager.db_name}'")
    except ConnectionFailure as exc:
        mongo_manager.client = None
        raise ConnectionFailure(f"Failed to connect to MongoDB: {exc}") from exc


async def disconnect_db() -> None:
    """Close the MongoDB connection."""
    if mongo_manager.client:
        mongo_manager.client.close()
        mongo_manager.client = None
        print("✅ Disconnected from MongoDB")


def get_db():
    """Return the active database handle."""
    return mongo_manager.database


def get_collection(name: str):
    """Convenience accessor for a collection."""
    return get_db()[name]


def ensure_object_id(value: str) -> ObjectId:
    """Validate and convert a string into ObjectId."""
    try:
        return ObjectId(value)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ObjectId")


async def insert_document(collection: str, document: Dict[str, Any]) -> str:
    """Insert a single document and return its ID."""
    result = await get_collection(collection).insert_one(document)
    return str(result.inserted_id)


async def insert_documents(collection: str, documents: List[Dict[str, Any]]) -> List[str]:
    """Insert multiple documents."""
    if not documents:
        return []
    result = await get_collection(collection).insert_many(documents)
    return [str(doc_id) for doc_id in result.inserted_ids]


async def read_document(collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Read a single document and normalize its _id."""
    doc = await get_collection(collection).find_one(query)
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc


async def read_documents(collection: str, query: Dict[str, Any], limit: int = 100) -> List[Dict[str, Any]]:
    """Read a list of documents matching a query."""
    cursor = get_collection(collection).find(query).limit(limit)
    docs = await cursor.to_list(length=limit)
    for doc in docs:
        if "_id" in doc:
            doc["_id"] = str(doc["_id"])
    return docs


async def fetch_full_certificate(certificate_id: str) -> Dict[str, Any]:
    """Fetch a certificate alongside its related evidence documents."""
    oid = ensure_object_id(certificate_id)
    certificate = await read_document("certificates", {"_id": oid})
    if not certificate:
        raise HTTPException(status_code=404, detail="Certificate not found")

    bundles = await _fetch_related_documents(str(oid))
    certificate.update(bundles)
    return certificate


async def _fetch_related_documents(certificate_id: str) -> Dict[str, Any]:
    from asyncio import gather

    mappings = {
        "ocr": "ocr_results",
        "metadata": "metadata_results",
        "qr": "qr_results",
        "tamper": "tamper_analysis",
        "authenticity": "authenticity_checks",
        "trust": "trust_scores",
        "audit_logs": "audit_logs",
    }

    async def load(key: str, collection: str):
        doc = await read_document(collection, {"certificate_id": certificate_id})
        return key, doc

    results = await gather(*(load(key, col) for key, col in mappings.items()))
    return {key: value for key, value in results}

