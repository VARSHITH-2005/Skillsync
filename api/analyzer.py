import os
import re
import json
import logging
from typing import Dict, Any, List, Optional, Tuple
import numpy as np
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger("skillsync.analyzer")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

# Common skill keywords dictionary for semantic parsing & fallback analysis
SKILL_TAXONOMY = [
    # Frontend
    "React", "TypeScript", "JavaScript", "Next.js", "Vue.js", "Angular", "HTML5", "CSS3",
    "Tailwind CSS", "Redux", "GraphQL", "Webpack", "Vite", "Zustand", "Sass",
    # Backend
    "Python", "FastAPI", "Django", "Flask", "Node.js", "Express", "Go", "Golang", "Java",
    "Spring Boot", "C#", ".NET", "Rust", "Ruby on Rails", "RESTful APIs", "gRPC", "Microservices",
    # Databases & Storage
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "DynamoDB", "Elasticsearch",
    "Prisma", "SQLAlchemy", "Database Indexing", "Neon",
    # Cloud & DevOps
    "AWS", "Google Cloud", "GCP", "Microsoft Azure", "Docker", "Kubernetes", "Terraform",
    "CI/CD", "GitHub Actions", "Linux", "Serverless", "Vercel", "Nginx",
    # AI & Data
    "Machine Learning", "Generative AI", "LLM", "Gemini API", "OpenAI", "LangChain",
    "Vector Databases", "Embeddings", "PyTorch", "TensorFlow", "Pandas", "NumPy",
    # Soft & Engineering Practices
    "Agile", "Scrum", "System Design", "Unit Testing", "TDD", "Code Review", "Git", "Security Best Practices"
]

def calculate_cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    """Computes exact cosine similarity between two float vectors using numpy."""
    u = np.array(vec_a, dtype=float)
    v = np.array(vec_b, dtype=float)
    norm_u = np.linalg.norm(u)
    norm_v = np.linalg.norm(v)
    if norm_u == 0 or norm_v == 0:
        return 0.0
    return float(np.dot(u, v) / (norm_u * norm_v))

def scale_similarity_to_score(raw_sim: float, skill_ratio: float = 0.5) -> float:
    """
    Calibrates raw embedding cosine similarity (~0.4 - 0.95 range)
    combined with explicit skill coverage to an intuitive 0-100% score.
    """
    # Scale raw embedding similarity: 0.40 -> 0%, 0.90 -> 100%
    clamped_sim = max(0.40, min(0.92, raw_sim))
    embedding_score = ((clamped_sim - 0.40) / 0.52) * 100.0

    # Combine 60% embedding semantic resonance + 40% keyword skill overlap
    composite = (embedding_score * 0.60) + (skill_ratio * 100.0 * 0.40)
    final_score = max(15.0, min(98.5, composite))
    return round(final_score, 1)

def extract_skills_heuristic(text: str) -> List[str]:
    """Finds skills from taxonomy matching within text with word boundary matching."""
    matched = []
    text_lower = f" {text.lower()} "
    for skill in SKILL_TAXONOMY:
        # Regex search with boundary awareness
        pattern = r'(?<![a-zA-Z0-9])' + re.escape(skill.lower()) + r'(?![a-zA-Z0-9])'
        if re.search(pattern, text_lower):
            matched.append(skill)
    return matched

def fallback_heuristic_analysis(
    resume_text: str,
    job_description: str,
    career_goal: Optional[str] = None,
    file_name: str = "Uploaded Resume"
) -> Dict[str, Any]:
    """
    Intelligent fallback analysis when Gemini API is offline or key is unconfigured.
    Guarantees reliable, realistic UI testing without 500 crashes.
    """
    logger.info("Executing heuristic fallback analysis...")
    resume_skills = extract_skills_heuristic(resume_text)
    jd_skills = extract_skills_heuristic(job_description)

    # In case JD has very few matched taxonomy skills, extract capitalized terms
    if len(jd_skills) < 4:
        potential = re.findall(r'\b[A-Z][a-zA-Z0-9+]{2,}\b', job_description)
        for p in potential[:8]:
            if p not in jd_skills and p not in ["The", "You", "Our", "And", "For", "Will", "Role", "Job", "Team", "With"]:
                jd_skills.append(p)

    matched = [s for s in jd_skills if s in resume_skills]
    missing = [s for s in jd_skills if s not in resume_skills]

    # Candidate name extraction heuristic
    first_lines = [l.strip() for l in resume_text.split("\n") if l.strip()][:5]
    candidate_name = "Candidate"
    for line in first_lines:
        words = line.split()
        if 2 <= len(words) <= 4 and all(w[0].isupper() for w in words if w.isalpha()):
            candidate_name = line
            break

    # Target role heuristic
    target_role = "Senior Software Engineer"
    role_match = re.search(r'(?:role|position|title|seeking a|hiring an?)\s*[:\-]?\s*([a-zA-Z0-9\s/]{3,35})', job_description, re.IGNORECASE)
    if role_match:
        target_role = role_match.group(1).strip()
    elif career_goal:
        target_role = career_goal.strip()

    # Calculate match ratio
    skill_coverage = len(matched) / max(1, len(jd_skills))
    # Simulated embedding similarity based on word overlap
    simulated_raw_sim = 0.50 + (0.35 * skill_coverage)
    compat_score = scale_similarity_to_score(simulated_raw_sim, skill_coverage)

    # Construct prioritized missing skills
    missing_items = []
    for idx, s in enumerate(missing[:6]):
        priority = "Critical" if idx < 2 else ("High" if idx < 4 else "Medium")
        missing_items.append({
            "skill": s,
            "priority": priority,
            "reason": f"Required in job specifications for {target_role} but not clearly emphasized on your resume.",
            "recommended_action": f"Build a focused hands-on micro-project or write technical notes showcasing practical experience with {s}."
        })

    # Construct dynamic 4-week roadmap
    top_missing = missing[:4] if missing else ["System Design", "Cloud Architecture", "Automated Testing", "CI/CD"]
    roadmap = [
        {
            "week": 1,
            "theme": f"Foundation & Core Gaps: {top_missing[0] if len(top_missing) > 0 else 'Core Competencies'}",
            "goal": f"Master fundamental concepts and setup practical environment for {top_missing[0] if len(top_missing) > 0 else 'key stack'}.",
            "action_items": [
                f"Study official documentation and core architecture of {top_missing[0] if len(top_missing) > 0 else 'core technologies'}.",
                "Set up local sandbox project and configure environment variables.",
                "Complete 3 practical exercises implementing standard design patterns."
            ],
            "estimated_hours": 10,
            "recommended_resources": ["Official Documentation", "GitHub Starter Templates", "Interactive Katas"]
        },
        {
            "week": 2,
            "theme": f"Integration & Advanced Patterns: {top_missing[1] if len(top_missing) > 1 else 'Integration Testing'}",
            "goal": f"Integrate {top_missing[1] if len(top_missing) > 1 else 'key tools'} into a production-like service architecture.",
            "action_items": [
                f"Build modular service layer utilizing {top_missing[1] if len(top_missing) > 1 else 'best practices'}.",
                "Implement end-to-end integration tests and validation schemas.",
                "Benchmark latency and optimize performance bottlenecks."
            ],
            "estimated_hours": 12,
            "recommended_resources": ["Architecture Deep Dives", "Production Case Studies", "Open Source Repositories"]
        },
        {
            "week": 3,
            "theme": f"Full-Stack Synergy & Cloud Deployment: {top_missing[2] if len(top_missing) > 2 else 'DevOps & CI/CD'}",
            "goal": "Deploy full-stack project with continuous integration and automated telemetry.",
            "action_items": [
                "Dockerize the service or configure Vercel / serverless edge functions.",
                "Configure automated CI/CD pipeline with GitHub Actions.",
                "Instrument structured logging, health checks, and error boundaries."
            ],
            "estimated_hours": 14,
            "recommended_resources": ["Vercel Documentation", "Docker & Kubernetes Guides", "GitHub Actions Marketplace"]
        },
        {
            "week": 4,
            "theme": "Portfolio Artifact & Interview Mastery",
            "goal": f"Synthesize new skills into high-visibility resume bullet points and tech interview talk tracks for {target_role}.",
            "action_items": [
                "Publish and document open-source project repository with comprehensive README and live demo.",
                "Draft 3 STAR-format resume bullet points with quantified business impact.",
                "Conduct mock technical interview sessions answering system design and behavioral questions."
            ],
            "estimated_hours": 8,
            "recommended_resources": ["Tech Interview Handbooks", "STAR Resume Guides", "System Design Primer"]
        }
    ]

    return {
        "candidate_name": candidate_name,
        "file_name": file_name,
        "target_role": target_role,
        "compatibility_score": compat_score,
        "executive_summary": (
            f"{candidate_name} exhibits a {compat_score}% overall alignment for the {target_role} role. "
            f"Strong command demonstrated in {', '.join(matched[:3]) if matched else 'core development fundamentals'}. "
            f"Addressing gaps in {', '.join([m['skill'] for m in missing_items[:2]]) if missing_items else 'advanced specialization'} "
            f"will elevate qualification from competitive to prime candidate."
        ),
        "matched_skills": matched if matched else resume_skills[:6],
        "missing_skills": missing_items,
        "roadmap": roadmap,
        "is_demo_mode": True
    }

def generate_gemini_analysis(
    resume_text: str,
    job_description: str,
    career_goal: Optional[str] = None,
    file_name: str = "Uploaded Resume"
) -> Dict[str, Any]:
    """
    Primary NLP pipeline:
    1. Generates text-embedding-004 vectors for resume and JD.
    2. Calculates cosine similarity with numpy.
    3. Invokes gemini-2.5-flash with structured JSON output for granular skills and 4-week roadmap.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        logger.warning("GEMINI_API_KEY is not configured. Falling back to heuristic engine.")
        return fallback_heuristic_analysis(resume_text, job_description, career_goal, file_name)

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)

        # 1. Generate Embeddings for Cosine Similarity
        logger.info("Generating text-embedding-004 embeddings...")
        embed_resume = client.models.embed_content(
            model="text-embedding-004",
            contents=resume_text[:4000] # Fit within embedding context
        )
        embed_jd = client.models.embed_content(
            model="text-embedding-004",
            contents=job_description[:4000]
        )

        vec_resume = embed_resume.embeddings[0].values
        vec_jd = embed_jd.embeddings[0].values
        raw_cosine_sim = calculate_cosine_similarity(vec_resume, vec_jd)
        logger.info(f"Raw cosine similarity computed: {raw_cosine_sim:.4f}")

        # 2. Invoke Gemini 2.5 Flash for Deep Skill Analysis & Structured Roadmap
        system_instruction = (
            "You are an elite Senior Tech Recruiter and AI Career Architect. "
            "Analyze the candidate's resume against the target job description and career goals. "
            "Output strictly valid JSON matching the required schema with zero markdown wrapper code blocks."
        )

        prompt = f"""
Candidate Resume:
\"\"\"
{resume_text[:8000]}
\"\"\"

Target Job Description:
\"\"\"
{job_description[:8000]}
\"\"\"

Candidate's Stated Career Goal:
{career_goal if career_goal else "Not specified"}

Please perform a thorough, objective technical analysis and return a JSON object with:
1. "candidate_name": Name extracted from resume, or "Candidate" if not found.
2. "target_role": Standardized target job title.
3. "executive_summary": High-impact 2-3 sentence summary evaluating strengths, match caliber, and critical growth vectors.
4. "matched_skills": Array of skill names present in BOTH the resume and job requirements.
5. "missing_skills": Array of objects for skills required by the job that are missing or weak in the resume:
   [
     {{
       "skill": "Skill Name",
       "priority": "Critical" | "High" | "Medium",
       "reason": "Why this skill is mandatory or impactful for this specific role",
       "recommended_action": "Specific project or actionable objective to acquire/prove it"
     }}
   ]
6. "roadmap": Exactly 4 weekly modules creating a realistic, high-impact upskilling timeline:
   [
     {{
       "week": 1,
       "theme": "Weekly Theme Title",
       "goal": "Core objective for the week",
       "action_items": ["Action item 1", "Action item 2", "Action item 3"],
       "estimated_hours": 10,
       "recommended_resources": ["Resource 1", "Resource 2"]
     }},
     ... (weeks 2, 3, 4)
   ]
"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2,
            )
        )

        response_text = response.text.strip()
        # Clean potential markdown fences if present
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]

        parsed_data = json.loads(response_text.strip())

        # Calculate calibrated final compatibility score
        matched_count = len(parsed_data.get("matched_skills", []))
        missing_count = len(parsed_data.get("missing_skills", []))
        total_skills = max(1, matched_count + missing_count)
        skill_coverage_ratio = matched_count / total_skills

        final_score = scale_similarity_to_score(raw_cosine_sim, skill_coverage_ratio)
        parsed_data["compatibility_score"] = final_score
        parsed_data["file_name"] = file_name
        parsed_data["is_demo_mode"] = False

        return parsed_data

    except Exception as e:
        logger.error(f"Gemini API invocation encountered error: {e}. Falling back gracefully.")
        fallback = fallback_heuristic_analysis(resume_text, job_description, career_goal, file_name)
        fallback["error_note"] = f"Generated via fallback engine due to: {str(e)}"
        return fallback
