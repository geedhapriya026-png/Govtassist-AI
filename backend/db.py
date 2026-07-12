"""
GovtAssist AI — Database Helper
---------------------------------
Thin wrapper around Python's built-in sqlite3 module. Handles:
  - Creating govtassist.db from schema.sql automatically on first run
  - Simple query helpers used by app.py

Kept deliberately simple (no ORM) so it's easy to read for beginners.
"""

import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "govtassist.db")
SCHEMA_PATH = os.path.join(BASE_DIR, "schema.sql")


def get_connection():
    """Returns a new SQLite connection with row access by column name."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """
    Creates govtassist.db from schema.sql if it doesn't exist yet.
    Safe to call on every app startup — schema.sql uses
    'CREATE TABLE IF NOT EXISTS', so this won't wipe existing data.
    """
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        schema_sql = f.read()

    conn = get_connection()
    try:
        conn.executescript(schema_sql)
        conn.commit()
    finally:
        conn.close()


def query_all(sql, params=()):
    """Run a SELECT and return a list of plain dicts."""
    conn = get_connection()
    try:
        rows = conn.execute(sql, params).fetchall()
        return [dict(row) for row in rows]
    finally:
        conn.close()


def query_one(sql, params=()):
    """Run a SELECT and return a single row as a dict, or None."""
    conn = get_connection()
    try:
        row = conn.execute(sql, params).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def execute(sql, params=()):
    """Run an INSERT/UPDATE/DELETE. Returns the new row id (for INSERTs)."""
    conn = get_connection()
    try:
        cursor = conn.execute(sql, params)
        conn.commit()
        return cursor.lastrowid
    finally:
        conn.close()
