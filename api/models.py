from datetime import datetime, timezone
from typing import List, Optional, Any
from sqlalchemy import Column, Integer, String, Float, Text, DateTime, JSON
from pydantic import BaseModel, Field
from api.database import Base

# SQLAlchemy ORM Model
class AnalysisRecord(Base):
    __tablename__ = "analysis_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    candidate_name = Column(String(255), default="Candidate", nullable=False)
    file_name = Column(String(255), default="Direct Input", nullable=False)
    target_role = Column(String(255), default="Target Role", nullable=False)
    compatibility_score = Column(Float, default=0.0, nullable=False)
    executive_summary = Column(Text, default="", nullable=True)
    matched_skills = Column(JSON, default=list, nullable=False)
    missing_skills = Column(JSON, default=list, nullable=False)
    roadmap = Column(JSON, default=list, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "candidate_name": self.candidate_name,
            "file_name": self.file_name,
            "target_role": self.target_role,
            "compatibility_score": round(self.compatibility_score, 1),
            "executive_summary": self.executive_summary,
            "matched_skills": self.matched_skills or [],
            "missing_skills": self.missing_skills or [],
            "roadmap": self.roadmap or [],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

# Pydantic Schemas for API Serialization & Validation
class MissingSkillItem(BaseModel):
    skill: str
    priority: str = Field(description="Critical, High, or Medium")
    reason: str
    recommended_action: str

class RoadmapWeekItem(BaseModel):
    week: int
    theme: str
    goal: str
    action_items: List[str]
    estimated_hours: int = 10
    recommended_resources: List[str]

class AnalysisResponse(BaseModel):
    id: Optional[int] = None
    candidate_name: str
    file_name: str
    target_role: str
    compatibility_score: float
    executive_summary: str
    matched_skills: List[str]
    missing_skills: List[MissingSkillItem]
    roadmap: List[RoadmapWeekItem]
    created_at: Optional[str] = None
    is_demo_mode: bool = False
    db_persisted: bool = True

class HistoryItem(BaseModel):
    id: int
    candidate_name: str
    file_name: str
    target_role: str
    compatibility_score: float
    created_at: str
    matched_skills_count: int
    missing_skills_count: int

class HistoryResponse(BaseModel):
    total: int
    records: List[HistoryItem]

class HealthResponse(BaseModel):
    status: str
    gemini_configured: bool
    database_type: str
    database_connected: bool
