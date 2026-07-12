-- ============================================================================
-- GovtAssist AI — SQLite Database Schema
-- ============================================================================
-- Three core tables: Users, Government Schemes, Uploaded Documents.
-- Schema only — no application logic. Run with:
--   sqlite3 govtassist.db < schema.sql
-- ============================================================================

PRAGMA foreign_keys = ON;

-- ----------------------------------------------------------------------------
-- Table: users
-- Stores registered citizens using the platform.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name       TEXT NOT NULL,
    email           TEXT NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,              -- store hashed passwords only, never plain text
    state           TEXT,                       -- e.g. 'Maharashtra'
    age             INTEGER,
    gender          TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
    occupation      TEXT,
    annual_income   REAL,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);


-- ----------------------------------------------------------------------------
-- Table: schemes
-- Stores government scheme details used by the Eligibility Checker.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS schemes (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    name                TEXT NOT NULL,
    category            TEXT NOT NULL,          -- e.g. 'Housing', 'Education', 'Healthcare'
    description         TEXT NOT NULL,
    benefit             TEXT,                   -- e.g. '₹6,000 per year'
    min_age             INTEGER,
    max_age             INTEGER,
    eligible_gender      TEXT CHECK (eligible_gender IN ('Male', 'Female', 'Other', 'Any')) DEFAULT 'Any',
    eligible_occupation  TEXT,                  -- e.g. 'Farmer', 'Student', 'Any'
    max_annual_income   REAL,                   -- income ceiling for eligibility, if any
    applicable_state    TEXT,                   -- specific state, or 'All' for nationwide schemes
    official_link       TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_schemes_category ON schemes (category);
CREATE INDEX IF NOT EXISTS idx_schemes_state ON schemes (applicable_state);


-- ----------------------------------------------------------------------------
-- Table: documents
-- Stores metadata for documents uploaded to the Document Explainer.
-- The actual file is stored on disk/cloud storage; this table tracks
-- metadata and the AI-generated explanation.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id             INTEGER NOT NULL,
    file_name           TEXT NOT NULL,
    file_type           TEXT NOT NULL,          -- e.g. 'application/pdf', 'image/png'
    file_size_kb        REAL,
    storage_path        TEXT,                   -- path or URL where the file is stored
    language            TEXT DEFAULT 'English',
    document_type       TEXT,                   -- AI-detected type, e.g. 'Income Tax Notice'
    ai_summary          TEXT,                   -- AI-generated plain-language summary
    risk_level          TEXT CHECK (risk_level IN ('Low', 'Medium', 'High')),
    uploaded_at         TEXT NOT NULL DEFAULT (datetime('now')),

    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents (user_id);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_at ON documents (uploaded_at);


-- ----------------------------------------------------------------------------
-- Sample seed data (optional — remove if you only want the schema)
-- ----------------------------------------------------------------------------

-- Demo user (id will be 1) so uploaded documents have a valid user_id to
-- reference before a real registration/login system is wired up.
INSERT INTO users (full_name, email, password_hash, state, age, gender, occupation, annual_income)
SELECT 'Demo User', 'demo@govtassist.ai', 'placeholder-hash', 'Maharashtra', 29, 'Other', 'Salaried Employee', 450000
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'demo@govtassist.ai');

INSERT INTO schemes (name, category, description, benefit, min_age, max_age, eligible_gender, eligible_occupation, max_annual_income, applicable_state, official_link)
SELECT * FROM (VALUES
    ('PM Awas Yojana (Urban)', 'Housing', 'Financial assistance for construction or purchase of a first home for eligible urban households.', 'Up to ₹2,67,000 subsidy', 18, 70, 'Any', 'Any', 1800000, 'All', 'https://pmaymis.gov.in'),
    ('PM Kisan Samman Nidhi', 'Agriculture', 'Income support for small and marginal farmer families across the country.', '₹6,000 per year', 18, 100, 'Any', 'Farmer', 200000, 'All', 'https://pmkisan.gov.in'),
    ('National Scholarship Portal', 'Education', 'Merit and means-based scholarships for students from economically weaker sections.', 'Up to ₹75,000 per year', 15, 30, 'Any', 'Student', 250000, 'All', 'https://scholarships.gov.in'),
    ('Ayushman Bharat (PM-JAY)', 'Healthcare', 'Health insurance cover for secondary and tertiary hospitalization for low-income families.', '₹5,00,000 health cover', 0, 100, 'Any', 'Any', 250000, 'All', 'https://pmjay.gov.in')
)
WHERE NOT EXISTS (SELECT 1 FROM schemes);
