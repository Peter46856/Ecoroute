# models.py or a new social_models.py
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class SocialPost(BaseModel):
    id: str
    user_id: str
    username: str
    media_url: str  # URL to the video or image
    media_type: str # "image" or "video"
    description: str
    latitude: float
    longitude: float
    likes: List[str] = [] # Array of user IDs
    comments: List[dict] = []
    timestamp: datetime = datetime.utcnow()