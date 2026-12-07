import os
import logging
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
            
        try:
            logger.info("Initializing Neon PostgreSQL connection with NullPool...")
            # Use NullPool for serverless execution to prevent connection exhaustion
            pg_engine = create_engine(
                raw_url,
                poolclass=NullPool,
                connect_args={"connect_timeout": 10}
            )
            # Test connection
            with pg_engine.connect() as conn:
                logger.info("Successfully connected to Neon PostgreSQL.")
            IS_NEON_POSTGRES = True
            return pg_engine
        except Exception as e:
            logger.warning(
                f"Failed to connect to Neon PostgreSQL ({e}). Falling back to in-memory database for resilience."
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
    logger.error(f"Critical error initializing engine: {e}")
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    """Create all database tables automatically on startup if they don't exist."""
    try:
        from api.models import AnalysisRecord  # Ensure models are registered
        Base.metadata.create_all(bind=engine)
        logger.info("Database schema initialized successfully.")
    except Exception as e:
        logger.error(f"Error initializing database schema: {e}")

def get_db():
    """FastAPI Dependency for database session lifecycle."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
