
import os
from dotenv import load_dotenv

# ==========================================
# LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv()


# ==========================================
# GOOGLE GEMINI CONFIGURATION
# ==========================================

GEMINI_API_KEY = os.getenv(
    "GEMINI_API_KEY", ""
).strip()

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash-lite"
).strip()


# ==========================================
# NEON POSTGRESQL CONFIGURATION
# ==========================================

DATABASE_URL = os.getenv(
    "DATABASE_URL", ""
).strip()

DATABASE_TIMEOUT = 10


# ==========================================
# APPLICATION SETTINGS
# ==========================================

MAX_QUERY_CHARS = 4000

HISTORY_TURNS = 10
