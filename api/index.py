import os
import logging
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, UploadFile, File, Form, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from api.database import init_db, get_db, IS_NEON_POSTGRES
from api.models import (
    AnalysisRecord,
    AnalysisResponse,
    HistoryResponse,
    HistoryItem,
    HealthResponse,
)
from api.parser import extract_text_from_bytes
from api.analyzer import generate_gemini_analysis

# Setup logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("skillsync.api")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    logger.info("SkillSync AI server starting up...")
    try:
        init_db()
    except Exception as e:
        logger.warning(f"Could not auto-initialize DB on startup: {e}")
    yield
    # Shutdown actions
    logger.info("SkillSync AI server shutting down...")

app = FastAPI(
    title="SkillSync AI API",
    description="Intelligent Job & Skill Gap Analyzer Engine (FastAPI + Neon PostgreSQL + Gemini)",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for Vite local dev server and Vercel preview deployments
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    """Health check endpoint to verify system status, Neon Postgres, and Gemini API readiness."""
    db_connected = False
    try:
        # Check active session
        db.execute(AnalysisRecord.__table__.select().limit(1))
        db_connected = True
    except Exception as e:
        logger.warning(f"Database health probe failed: {e}")

    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_active = bool(gemini_key and gemini_key != "your_gemini_api_key_here")

    return HealthResponse(
        status="healthy",
        gemini_configured=gemini_active,
        database_type="Neon Serverless PostgreSQL" if IS_NEON_POSTGRES else "In-Memory Resilient Fallback",
        database_connected=db_connected
    )

@app.post("/api/analyze", response_model=AnalysisResponse)
def analyze_skills(
    resume_file: Optional[UploadFile] = File(None),
    resume_text: Optional[str] = Form(None),
    job_description: str = Form(...),
    career_goal: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    """
    Analyzes resume against job description:
    1. In-memory document parsing (PDF, DOCX, TXT) or raw text.
    2. Vector embeddings cosine similarity & Gemini 2.5 Flash roadmap extraction.
    3. Persists evaluation to Neon PostgreSQL.
    """
    raw_resume = ""
    file_name = "Pasted Resume Text"

    # 1. Parse uploaded resume or text input
    if resume_file and resume_file.filename:
        file_name = resume_file.filename
        file_bytes = resume_file.file.read()
        if len(file_bytes) > 10 * 1024 * 1024:  # 10MB safety limit
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Resume file exceeds maximum size limit (10MB)."
            )
        try:
            raw_resume, _ = extract_text_from_bytes(file_bytes, resume_file.filename)
        except ValueError as e:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    elif resume_text and resume_text.strip():
        raw_resume = resume_text.strip()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a resume document (PDF, DOCX, TXT) or paste resume text."
        )

    if not job_description or not job_description.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description is required to perform compatibility analysis."
        )

    # 2. Run NLP & Gemini analysis
    try:
        result = generate_gemini_analysis(
            resume_text=raw_resume,
            job_description=job_description.strip(),
            career_goal=career_goal.strip() if career_goal else None,
            file_name=file_name
        )
    except Exception as e:
        logger.error(f"Analysis engine failure: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )

    # 3. Persist record to Neon PostgreSQL
    db_persisted = False
    record_id = None
    created_at_str = None

    try:
        record = AnalysisRecord(
            candidate_name=result.get("candidate_name", "Candidate"),
            file_name=file_name,
            target_role=result.get("target_role", "Target Role"),
            compatibility_score=result.get("compatibility_score", 0.0),
            executive_summary=result.get("executive_summary", ""),
            matched_skills=result.get("matched_skills", []),
            missing_skills=result.get("missing_skills", []),
            roadmap=result.get("roadmap", []),
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        record_id = record.id
        created_at_str = record.created_at.isoformat() if record.created_at else None
        db_persisted = True
        logger.info(f"Analysis record #{record_id} saved to database.")
    except Exception as e:
        logger.warning(f"Could not persist record to database ({e}). Proceeding without persistence.")
        db.rollback()

    result["id"] = record_id
    result["file_name"] = file_name
    result["created_at"] = created_at_str
    result["db_persisted"] = db_persisted

    return result

@app.get("/api/history", response_model=HistoryResponse)
def get_history(db: Session = Depends(get_db)):
    """Fetches recent evaluation records from Neon PostgreSQL."""
    try:
        records = db.query(AnalysisRecord).order_by(AnalysisRecord.created_at.desc()).limit(25).all()
        items = []
        for r in records:
            matched_len = len(r.matched_skills) if isinstance(r.matched_skills, list) else 0
            missing_len = len(r.missing_skills) if isinstance(r.missing_skills, list) else 0
            items.append(
                HistoryItem(
                    id=r.id,
                    candidate_name=r.candidate_name or "Candidate",
                    file_name=r.file_name or "Resume",
                    target_role=r.target_role or "Role",
                    compatibility_score=round(r.compatibility_score, 1),
                    created_at=r.created_at.strftime("%b %d, %Y • %H:%M") if r.created_at else "Recently",
                    matched_skills_count=matched_len,
                    missing_skills_count=missing_len
                )
            )
        return HistoryResponse(total=len(items), records=items)
    except Exception as e:
        logger.warning(f"Error fetching history from database: {e}")
        return HistoryResponse(total=0, records=[])

@app.get("/api/history/{record_id}", response_model=AnalysisResponse)
def get_history_detail(record_id: int, db: Session = Depends(get_db)):
    """Retrieves full details of a specific analysis record."""
    try:
        record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Analysis record #{record_id} not found."
            )
        data = record.to_dict()
        data["db_persisted"] = True
        data["is_demo_mode"] = False
        return data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error reading history record #{record_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database query failed: {str(e)}"
        )

@app.delete("/api/history/{record_id}")
def delete_history_item(record_id: int, db: Session = Depends(get_db)):
    """Deletes an analysis record from Neon PostgreSQL."""
    try:
        record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Analysis record #{record_id} not found."
            )
        db.delete(record)
        db.commit()
        return {"status": "success", "message": f"Record #{record_id} deleted."}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting record #{record_id}: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete record: {str(e)}"
        )
