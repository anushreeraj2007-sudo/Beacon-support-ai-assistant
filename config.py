
import os
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

# Google Gemini configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

# Neon / PostgreSQL connection URL
# Neon provides this after running `neon deploy`.
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

# Local PostgreSQL fallback configuration
DB_CONFIG = {
    "host": os.getenv("DATABASE_HOST", "localhost"),
    "port": int(os.getenv("DATABASE_PORT", "5432")),
    "dbname": os.getenv("DATABASE_NAME", "beacon_support"),
    "user": os.getenv("DATABASE_USER", "beacon_admin"),
    "password": os.getenv("DATABASE_PASSWORD", ""),
    "connect_timeout": 10,
}

# Application settings
MAX_QUERY_CHARS = 4000
HISTORY_TURNS = 10
DATABASE_TIMEOUT = 10
