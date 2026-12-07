import os
import logging
from threading import Lock
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import NullPool, StaticPool
from dotenv import load_dotenv

# Load local environment variables if available
load_dotenv()

logger = logging.getLogger("skillsync.database")
Base = declarative_base()

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

# Configuration flags
IS_NEON_POSTGRES = False
engine = None
SessionLocal = None
_schema_initialized = False
_schema_lock = Lock()

def get_engine():
    global IS_NEON_POSTGRES
    raw_url = os.getenv("DATABASE_URL", "").strip()
    
    if raw_url:
        # Standardize URL for SQLAlchemy + psycopg2
        if raw_url.startswith("postgres://"):
            raw_url = raw_url.replace("postgres://", "postgresql://", 1)
        
        # Ensure sslmode=require for Neon PostgreSQL
        if "sslmode=" not in raw_url and "neon.tech" in raw_url:
            separator = "&" if "?" in raw_url else "?"
            raw_url = f"{raw_url}{separator}sslmode=require"

        logger.info("Initializing Neon PostgreSQL connection with NullPool...")
        # Defer connecting until a request so transient cold-start failures can be retried.
        IS_NEON_POSTGRES = True
        return create_engine(
            raw_url,
            poolclass=NullPool,
            connect_args={"connect_timeout": 10}
        )
            
    logger.info("Using SQLite in-memory fallback database.")
    IS_NEON_POSTGRES = False
    return create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )

try:
    engine = get_engine()
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
except Exception as e:
    if DATABASE_URL:
        logger.exception("Critical error initializing the configured database engine.")
        raise

    logger.error(f"Critical error initializing engine: {e}")
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    """Create all database tables once before serving a database-backed request."""
    global _schema_initialized

    with _schema_lock:
        if _schema_initialized:
            return

        from api.models import AnalysisRecord  # Ensure models are registered
        try:
            Base.metadata.create_all(bind=engine)
        except Exception:
            logger.exception("Error initializing database schema.")
            raise

        _schema_initialized = True
        logger.info("Database schema initialized successfully.")

def get_db():
    """FastAPI Dependency for database session lifecycle."""
    init_db()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
