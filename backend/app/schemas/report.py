from datetime import datetime
from pydantic import BaseModel, ConfigDict

class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    file_path: str
    created_at: datetime

class ReportGenerateRequest(BaseModel):
    title: str = "FitGenie AI Personalized Fitness & Wellness Report"
