from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import ConnectionFailure
import os
from typing import Optional

class MongoDB:
    client: Optional[AsyncIOMotorClient] = None

db = MongoDB()

async def connect_db():
    """Connect to MongoDB Atlas"""
    mongodb_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    db.client = AsyncIOMotorClient(mongodb_url)
    try:
        # Test connection
        await db.client.admin.command('ping')
        print("✅ Connected to MongoDB")
    except ConnectionFailure:
        print("❌ Failed to connect to MongoDB")
        raise

async def disconnect_db():
    """Disconnect from MongoDB"""
    if db.client:
        db.client.close()
        print("✅ Disconnected from MongoDB")

def get_database():
    """Get database instance"""
    database_name = os.getenv("MONGODB_DATABASE", "certificate_detection")
    return db.client[database_name]

