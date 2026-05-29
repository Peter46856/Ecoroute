from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import uuid
from datetime import datetime

router = APIRouter(prefix="/social", tags=["Social"])

# Mock database (to be replaced with MongoDB later)
social_db = []

class PostCreate(BaseModel):
    media_url: str
    media_type: str
    description: str
    latitude: float
    longitude: float
    username: str

class CommentCreate(BaseModel):
    username: str
    text: str

@router.post("/posts")
async def create_post(post: PostCreate):
    new_post = {
        "id": str(uuid.uuid4()),
        "media_url": post.media_url,
        "media_type": post.media_type,
        "description": post.description,
        "latitude": post.latitude,
        "longitude": post.longitude,
        "username": post.username,
        "likes": [],
        "comments": [],
        "timestamp": datetime.utcnow().isoformat()
    }
    social_db.insert(0, new_post)
    return new_post

@router.get("/posts")
async def get_posts():
    return social_db

@router.post("/posts/{post_id}/like")
async def like_post(post_id: str, username: str):
    for post in social_db:
        if post["id"] == post_id:
            if username in post["likes"]:
                post["likes"].remove(username)
            else:
                post["likes"].append(username)
            return {"likes_count": len(post["likes"]), "liked_by": post["likes"]}
    raise HTTPException(status_code=404, detail="Post not found")

@router.post("/posts/{post_id}/comment")
async def add_comment(post_id: str, comment: CommentCreate):
    for post in social_db:
        if post["id"] == post_id:
            new_comment = {
                "id": str(uuid.uuid4()),
                "username": comment.username,
                "text": comment.text,
                "timestamp": datetime.utcnow().isoformat()
            }
            post["comments"].append(new_comment)
            return new_comment
    raise HTTPException(status_code=404, detail="Post not found")