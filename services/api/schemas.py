from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class Trend(BaseModel):
    topic_id: int
    label: str
    volume: int
    sentiment: float

class HealthStatus(BaseModel):
    status: str
    db: str
    kafka: str
    time: datetime
