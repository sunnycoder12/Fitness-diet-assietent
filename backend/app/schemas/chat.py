from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class ChatInput(BaseModel):
    message: str
    session_id: Optional[int] = None

class ChatMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    session_id: int
    role: str
    content: str
    created_at: datetime

class ChatResponse(BaseModel):
    session_id: int
    response: str
    message_id: int

class ChatSessionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageOut] = []
