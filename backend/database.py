
import logging
from datetime import datetime, timezone

import psycopg
from psycopg.rows import dict_row

import config


logger = logging.getLogger(__name__)


# ==========================================
# DATABASE SCHEMA
# ==========================================

SCHEMA = """
CREATE TABLE IF NOT EXISTS interactions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    request_id VARCHAR(255) NOT NULL UNIQUE,

    session_id VARCHAR(255) NOT NULL,

    customer_query TEXT NOT NULL,

    ai_response TEXT NOT NULL,

    timestamp TIMESTAMPTZ NOT NULL,

    input_type VARCHAR(10) NOT NULL
        CHECK (input_type IN ('Text', 'Voice'))
);

CREATE INDEX IF NOT EXISTS idx_session
ON interactions(session_id, id);
"""


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_connection():
    """
    Establish a PostgreSQL database connection.

    Production:
        Uses DATABASE_URL for Neon PostgreSQL.

    Local development:
        Uses the individual DB_CONFIG settings.
    """

    database_url = getattr(config, "DATABASE_URL", "")

    if database_url:

        return psycopg.connect(
            database_url,
            row_factory=dict_row,
            connect_timeout=10,
        )

    return psycopg.connect(
        **config.DB_CONFIG,
        row_factory=dict_row,
    )


# ==========================================
# EXECUTE DATABASE QUERIES
# ==========================================

def _run(sql, params=()):
    """
    Execute a parameterized SQL query.

    Automatically commits successful operations
    and closes the database connection.
    """

    with get_connection() as db:

        with db.cursor() as cursor:

            cursor.execute(sql, params)

            if cursor.description:
                return cursor.fetchall()

            return []


# ==========================================
# INITIALIZE DATABASE
# ==========================================

def init_db():
    """
    Create required PostgreSQL tables and indexes.

    Safe to call repeatedly.
    """

    with get_connection() as db:

        with db.cursor() as cursor:
            cursor.execute(SCHEMA)

    logger.info("PostgreSQL database initialized successfully.")


# ==========================================
# DATABASE HEALTH CHECK
# ==========================================

def health_check():
    """
    Verify that PostgreSQL is reachable.
    """

    with get_connection() as db:

        with db.cursor() as cursor:

            cursor.execute("SELECT 1 AS status")

            result = cursor.fetchone()

            return result["status"] == 1


# ==========================================
# FIND EXISTING REQUEST
# ==========================================

def find(request_id):
    """
    Find an existing interaction using request_id.

    Returns a dictionary if found,
    otherwise returns None.
    """

    rows = _run(
        """
        SELECT *
        FROM interactions
        WHERE request_id = %s
        """,
        (request_id,)
    )

    return rows[0] if rows else None


# ==========================================
# RETRIEVE CONVERSATION HISTORY
# ==========================================

def history(session_id, limit):
    """
    Retrieve the latest conversation turns
    for a particular session.

    Returns conversations in chronological order.
    """

    rows = _run(
        """
        SELECT customer_query, ai_response
        FROM interactions
        WHERE session_id = %s
        ORDER BY id DESC
        LIMIT %s
        """,
        (session_id, limit)
    )

    return [
        (row["customer_query"], row["ai_response"])
        for row in reversed(rows)
    ]


# ==========================================
# UTC TIMESTAMP
# ==========================================

def now():
    """
    Generate the current UTC timestamp.
    """

    return datetime.now(timezone.utc)


# ==========================================
# SAVE CUSTOMER INTERACTION
# ==========================================

def save(
    request_id,
    session_id,
    query,
    response,
    timestamp,
    input_type
):
    """
    Save a customer query and AI response.

    Duplicate request IDs are ignored.
    """

    if input_type not in ("Text", "Voice"):
        raise ValueError("Invalid input type.")

    _run(
        """
        INSERT INTO interactions (
            request_id,
            session_id,
            customer_query,
            ai_response,
            timestamp,
            input_type
        )
        VALUES (%s, %s, %s, %s, %s, %s)
        ON CONFLICT (request_id) DO NOTHING
        """,
        (
            request_id,
            session_id,
            query,
            response,
            timestamp,
            input_type
        )
    )


# ==========================================
# RETRIEVE RECENT INTERACTIONS
# ==========================================

def recent(limit=100):
    """
    Retrieve the most recent customer interactions.
    """

    rows = _run(
        """
        SELECT
            id,
            customer_query,
            ai_response,
            timestamp,
            input_type
        FROM interactions
        ORDER BY id DESC
        LIMIT %s
        """,
        (limit,)
    )

    return rows


# ==========================================
# TEST DATABASE MODULE
# ==========================================

if __name__ == "__main__":

    try:

        print("Connecting to PostgreSQL...")

        if not health_check():
            raise RuntimeError("Database health check failed.")

        print("Database connection successful!")

        init_db()

        print("\nRetrieving recent interactions:")

        for row in recent():
            print(row)

        print("\nPostgreSQL connection test successful!")

    except Exception:

        logger.exception("Database connection test failed.")
        raise
