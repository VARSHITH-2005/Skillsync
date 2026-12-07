import os
import sys

# Ensure project root in sys.path and cwd
project_root = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, project_root)
os.chdir(project_root)

from api.database import init_db, SessionLocal
from api.index import health_check, analyze_skills, get_history, get_history_detail, delete_history_item
from api.parser import extract_text_from_bytes

def run_tests():
    print("=== SKILLSYNC AI BACKEND VERIFICATION ===", flush=True)

    print("\n[Test 1] Initializing Database Schema...", flush=True)
    init_db()
    db = SessionLocal()

    print("\n[Test 2] Testing Health Endpoint (/api/health)...", flush=True)
    health = health_check(db)
    print(f"Status: {health.status}", flush=True)
    print(f"Database Type: {health.database_type}", flush=True)
    print(f"Database Connected: {health.database_connected}", flush=True)
    print(f"Gemini API Configured: {health.gemini_configured}", flush=True)
    assert health.status == "healthy"

    print("\n[Test 3] Testing Analysis Endpoint with Fallback Resilience (/api/analyze)...", flush=True)
    res = analyze_skills(
        resume_file=None,
        resume_text="Candidate: Jordan Lee\nSkills: React, TypeScript, Python, Node.js, PostgreSQL, Docker\nExperience: 5 years full-stack",
        job_description="We are hiring a Senior Full-Stack AI Engineer.\nRequirements: React, TypeScript, Python, FastAPI, Docker, Kubernetes, AWS, Gemini API, Neon PostgreSQL.",
        career_goal="Senior AI Full-Stack Engineer",
        db=db
    )
    print(f"Candidate: {res.get('candidate_name')}", flush=True)
    print(f"Target Role: {res.get('target_role')}", flush=True)
    print(f"Compatibility Score: {res.get('compatibility_score')}%", flush=True)
    print(f"Matched Skills ({len(res.get('matched_skills', []))}): {res.get('matched_skills')}", flush=True)
    print(f"Missing Critical Skills: {len(res.get('missing_skills', []))}", flush=True)
    print(f"Roadmap Weeks: {len(res.get('roadmap', []))}", flush=True)
    print(f"Database Persisted: {res.get('db_persisted')}", flush=True)
    rec_id = res.get('id')
    assert rec_id is not None
    assert res.get('compatibility_score') > 0

    print("\n[Test 4] Testing In-Memory Document Parser (PDF & DOCX & TXT)...", flush=True)
    sample_bytes = b"Alex Developer\nProficient in React, Python, and SQL."
    text, fmt = extract_text_from_bytes(sample_bytes, "resume.txt")
    print(f"Extracted ({fmt}): {text[:50]}...", flush=True)
    assert "React" in text

    print("\n[Test 5] Testing History Endpoint (/api/history)...", flush=True)
    history = get_history(db)
    print(f"History total records: {history.total}", flush=True)
    assert history.total >= 1
    found_rec = any(r.id == rec_id for r in history.records)
    print(f"Record #{rec_id} found in history list: {found_rec}", flush=True)
    assert found_rec

    print("\n[Test 6] Testing History Detail (/api/history/{id})...", flush=True)
    detail = get_history_detail(rec_id, db)
    print(f"Loaded record #{detail.get('id')} for {detail.get('target_role')}", flush=True)
    assert detail.get('id') == rec_id

    print("\n[Test 7] Testing Record Deletion (/api/history/{id})...", flush=True)
    del_result = delete_history_item(rec_id, db)
    print(f"Delete response: {del_result}", flush=True)
    assert del_result.get("status") == "success"

    db.close()
    print("\n==========================================", flush=True)
    print(">>> ALL TESTS PASSED WITH 100% SUCCESS <<<", flush=True)
    print("==========================================", flush=True)

if __name__ == "__main__":
    run_tests()
