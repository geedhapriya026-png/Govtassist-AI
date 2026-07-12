"""
GovtAssist AI — Flask Backend (Final)
========================================
A beginner-friendly Flask backend for GovtAssist AI. Routes cover Home,
Dashboard, Scheme Eligibility Checker, Government Process Guide, and
Document Explainer.

What's real vs. placeholder:
  - Schemes are read from the SQLite database (schema.sql), seeded with
    sample rows automatically on first run.
  - Eligibility "matching" is a simple, readable filter over those rows —
    not a certified eligibility engine, just enough to feel real.
  - Uploaded documents are logged as metadata rows in the `documents`
    table (no file bytes are persisted to disk in this simple version).
  - Document explanations use ai_service.py, which calls a real AI model
    if ANTHROPIC_API_KEY is set, otherwise returns a clearly-labeled
    placeholder — so the endpoint always works out of the box.

Run locally:
    pip install -r requirements.txt
    python app.py

Server runs at: http://127.0.0.1:5000
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime

import db
import ai_service

app = Flask(__name__)

# Allow the React dev server (e.g. http://localhost:5173 or :3000) to call this API.
CORS(app)

# Create govtassist.db from schema.sql if it doesn't exist yet (idempotent).
db.init_db()


# ---------------------------------------------------------------------------
# Helper: consistent success/error response shape
# ---------------------------------------------------------------------------
def success_response(data, message="OK"):
    return jsonify({
        "success": True,
        "message": message,
        "data": data,
    })


def error_response(message, status_code=400):
    response = jsonify({
        "success": False,
        "message": message,
        "data": None,
    })
    response.status_code = status_code
    return response


# ---------------------------------------------------------------------------
# Home route
# ---------------------------------------------------------------------------
@app.route("/api/home", methods=["GET"])
def home():
    """Basic landing page data — stats shown on the homepage."""
    scheme_count = db.query_one("SELECT COUNT(*) AS count FROM schemes")
    total_schemes = scheme_count["count"] if scheme_count else 120

    data = {
        "title": "GovtAssist AI",
        "tagline": "Government services, made simple with AI",
        "stats": [
            {"label": "Schemes covered", "value": f"{total_schemes}+"},
            {"label": "States & UTs", "value": "28"},
            {"label": "Citizens helped", "value": "50k+"},
        ],
    }
    return success_response(data, "Welcome to GovtAssist AI API")


# ---------------------------------------------------------------------------
# Dashboard route
# ---------------------------------------------------------------------------
@app.route("/api/dashboard", methods=["GET"])
def dashboard():
    """Sample dashboard data — welcome info, cards, recent activity."""
    data = {
        "user_name": "Aditi",
        "cards": [
            {
                "id": "eligibility",
                "title": "Scheme Eligibility Checker",
                "description": "Find out which government schemes and benefits you qualify for.",
                "meta": "120+ schemes indexed",
            },
            {
                "id": "process-guide",
                "title": "Government Process Guide",
                "description": "Step-by-step guidance for applications, renewals, and procedures.",
                "meta": "45 processes covered",
            },
            {
                "id": "document-explainer",
                "title": "Government Document Explainer",
                "description": "Upload a government letter or notice and get a plain-language explanation.",
                "meta": "Supports PDF & images",
            },
        ],
        "recent_activity": [
            {"label": "Checked eligibility for PM Awas Yojana", "time": "2 days ago"},
            {"label": "Explained: Income Tax Notice u/s 143(1)", "time": "5 days ago"},
            {"label": "Started guide: Passport Renewal", "time": "1 week ago"},
        ],
    }
    return success_response(data, "Dashboard data loaded")


# ---------------------------------------------------------------------------
# Scheme Eligibility Checker route
# ---------------------------------------------------------------------------
# Fallback data used only if the database table is empty or unreadable —
# keeps the endpoint working even before schema.sql has been run.
FALLBACK_SCHEMES = [
    {
        "name": "PM Awas Yojana (Urban)", "category": "Housing", "match": 94,
        "description": "Financial assistance for construction or purchase of a first home for eligible urban households.",
        "benefit": "Up to ₹2,67,000 subsidy",
    },
    {
        "name": "PM Kisan Samman Nidhi", "category": "Agriculture", "match": 81,
        "description": "Income support for small and marginal farmer families across the country.",
        "benefit": "₹6,000 per year",
    },
    {
        "name": "National Scholarship Portal", "category": "Education", "match": 76,
        "description": "Merit and means-based scholarships for students from economically weaker sections.",
        "benefit": "Up to ₹75,000 per year",
    },
    {
        "name": "Ayushman Bharat (PM-JAY)", "category": "Healthcare", "match": 68,
        "description": "Health insurance cover for secondary and tertiary hospitalization for low-income families.",
        "benefit": "₹5,00,000 health cover",
    },
]


def _score_match(scheme_row, age, gender, occupation, income):
    """
    Very simple, readable "match score" for demo purposes — not a real
    eligibility engine. Starts at a base score and adjusts based on how
    well the applicant's details line up with the scheme's fields.
    """
    score = 50

    if age is not None:
        min_age = scheme_row.get("min_age")
        max_age = scheme_row.get("max_age")
        if (min_age is None or age >= min_age) and (max_age is None or age <= max_age):
            score += 12
        else:
            score -= 25

    if income is not None and scheme_row.get("max_annual_income"):
        if income <= scheme_row["max_annual_income"]:
            score += 12
        else:
            score -= 20

    eligible_occupation = (scheme_row.get("eligible_occupation") or "Any")
    if eligible_occupation == "Any":
        score += 8
    elif occupation and eligible_occupation.lower() == occupation.lower():
        score += 25
    elif occupation:
        score -= 20

    eligible_gender = (scheme_row.get("eligible_gender") or "Any")
    if gender and (eligible_gender == "Any" or eligible_gender.lower() == gender.lower()):
        score += 5

    return max(5, min(99, score))


@app.route("/api/eligibility-check", methods=["POST"])
def eligibility_check():
    """
    Accepts applicant details (state, age, gender, occupation, income) and
    returns matched schemes with a simple computed match score. Reads
    scheme data from SQLite; falls back to sample data if the DB table
    is empty so the endpoint always returns something useful.
    """
    payload = request.get_json(silent=True) or {}

    state = payload.get("state")
    age = payload.get("age")
    gender = payload.get("gender")
    occupation = payload.get("occupation")
    income = payload.get("income")

    try:
        age = int(age) if age not in (None, "") else None
    except (TypeError, ValueError):
        age = None
    try:
        income = float(income) if income not in (None, "") else None
    except (TypeError, ValueError):
        income = None

    try:
        rows = db.query_all("SELECT * FROM schemes")
    except Exception:
        rows = []

    if rows:
        matched = []
        for row in rows:
            match_score = _score_match(row, age, gender, occupation, income)
            matched.append({
                "name": row["name"],
                "category": row["category"],
                "description": row["description"],
                "benefit": row["benefit"],
                "match": match_score,
            })
        matched.sort(key=lambda s: s["match"], reverse=True)
    else:
        matched = FALLBACK_SCHEMES

    data = {
        "submitted_profile": payload,
        "matched_schemes": matched,
        "total_matches": len(matched),
    }
    return success_response(data, "Eligibility check complete")


@app.route("/api/schemes", methods=["GET"])
def get_schemes():
    """Returns all schemes from the database (e.g. for browsing without a form)."""
    try:
        rows = db.query_all("SELECT * FROM schemes ORDER BY category, name")
    except Exception:
        rows = FALLBACK_SCHEMES
    return success_response(rows, "Schemes loaded")


# ---------------------------------------------------------------------------
# Government Process Guide route
# ---------------------------------------------------------------------------
GUIDES = [
    {
        "id": "aadhaar-address",
        "title": "Aadhaar Address Change",
        "category": "Identity",
        "duration": "3–5 working days",
        "difficulty": "Easy",
        "summary": "Update the residential address on your Aadhaar card online or at an enrolment centre.",
        "documents": ["Proof of new address", "Aadhaar number", "Registered mobile number"],
        "steps": [
            {"title": "Visit the official Aadhaar Self-Service Update Portal",
             "detail": "Log in using your 12-digit Aadhaar number and the OTP sent to your registered mobile number."},
            {"title": "Select 'Update Address'",
             "detail": "Enter your new residential address exactly as it appears on your proof document."},
            {"title": "Upload address proof",
             "detail": "Upload a scanned copy of an accepted document dated within the last 3 months."},
            {"title": "Pay the update fee",
             "detail": "Complete the payment online to proceed to submission."},
            {"title": "Submit and note your URN",
             "detail": "Save your Update Request Number (URN) to track your request."},
            {"title": "Track status and download updated Aadhaar",
             "detail": "Once approved, download your updated e-Aadhaar from the portal."},
        ],
    },
    {
        "id": "passport-renewal",
        "title": "Passport Renewal",
        "category": "Travel",
        "duration": "2–3 weeks",
        "difficulty": "Moderate",
        "summary": "Renew an expiring or expired passport through the Passport Seva portal.",
        "documents": ["Old passport", "Address proof", "Passport-size photographs"],
        "steps": [
            {"title": "Register on the Passport Seva portal", "detail": "Create an account or log in."},
            {"title": "Fill the renewal application form", "detail": "Complete the online form with current details."},
            {"title": "Pay the applicable fee", "detail": "Pay securely through the portal."},
            {"title": "Schedule an appointment", "detail": "Book a slot at your nearest Passport Seva Kendra."},
            {"title": "Visit the PSK with original documents", "detail": "Carry originals for verification."},
            {"title": "Track application and receive new passport", "detail": "Your renewed passport is dispatched by post."},
        ],
    },
    {
        "id": "driving-license",
        "title": "Driving License Renewal",
        "category": "Transport",
        "duration": "1–2 weeks",
        "difficulty": "Easy",
        "summary": "Renew a driving license that has expired or is nearing expiry through the Parivahan portal.",
        "documents": ["Old driving license", "Recent photograph", "Medical certificate (if 40+)"],
        "steps": [
            {"title": "Go to the Parivahan Sewa portal", "detail": "Select your state and choose 'Renewal of Driving License'."},
            {"title": "Enter license and personal details", "detail": "Provide your existing license number and date of birth."},
            {"title": "Upload required documents", "detail": "Upload a photo, signature, and medical certificate if applicable."},
            {"title": "Pay the renewal fee", "detail": "Complete the payment online."},
            {"title": "Book an RTO appointment (if required)", "detail": "Book a slot for biometric verification."},
            {"title": "Collect your renewed license", "detail": "Delivered by courier or available for pickup."},
        ],
    },
    {
        "id": "scholarship-application",
        "title": "National Scholarship Application",
        "category": "Education",
        "duration": "4–6 weeks",
        "difficulty": "Moderate",
        "summary": "Apply for merit or means-based scholarships through the National Scholarship Portal (NSP).",
        "documents": ["Income certificate", "Previous marksheet", "Bank passbook copy"],
        "steps": [
            {"title": "Register on the National Scholarship Portal", "detail": "Create a fresh registration with institution and course details."},
            {"title": "Complete your student profile", "detail": "Fill in personal, academic, and bank account details accurately."},
            {"title": "Select applicable scholarship schemes", "detail": "Choose from schemes you're eligible for."},
            {"title": "Upload supporting documents", "detail": "Upload income certificate, marksheet, and bank passbook copy."},
            {"title": "Submit for institutional verification", "detail": "Your institution verifies and forwards your application."},
            {"title": "Track disbursal status", "detail": "Funds are credited directly to your linked bank account."},
        ],
    },
    {
        "id": "pan-card",
        "title": "PAN Card Application",
        "category": "Identity",
        "duration": "10–15 days",
        "difficulty": "Easy",
        "summary": "Apply for a new Permanent Account Number (PAN) card for tax and financial purposes.",
        "documents": ["Identity proof", "Address proof", "Date of birth proof"],
        "steps": [
            {"title": "Visit the NSDL or UTIITSL portal", "detail": "Choose 'New PAN — Indian Citizen' and select the applicable form."},
            {"title": "Fill in personal details", "detail": "Enter name, date of birth, and contact details exactly as per documents."},
            {"title": "Upload photograph, signature, and documents", "detail": "Upload a passport photo and scanned proof documents."},
            {"title": "Pay the application fee", "detail": "Pay online — charges vary for physical vs paperless applications."},
            {"title": "e-Verify or send physical documents", "detail": "Complete e-KYC via Aadhaar OTP, or courier signed documents."},
            {"title": "Track and receive your PAN card", "detail": "PAN card is dispatched by post once issued."},
        ],
    },
]


@app.route("/api/process-guide", methods=["GET"])
def process_guide():
    """
    Returns step-by-step guides. Supports an optional ?q= search query to
    filter by title/category (simple case-insensitive substring match).
    """
    query = request.args.get("q", "").strip().lower()
    guides = GUIDES
    if query:
        guides = [
            g for g in GUIDES
            if query in g["title"].lower() or query in g["category"].lower()
        ]
    return success_response(guides, "Process guides loaded")


@app.route("/api/process-guide/<guide_id>", methods=["GET"])
def process_guide_detail(guide_id):
    """Returns a single guide by id."""
    guide = next((g for g in GUIDES if g["id"] == guide_id), None)
    if not guide:
        return error_response(f"No guide found with id '{guide_id}'", 404)
    return success_response(guide, "Guide found")


# ---------------------------------------------------------------------------
# Document Explainer route
# ---------------------------------------------------------------------------
@app.route("/api/document-explainer", methods=["POST"])
def document_explainer():
    """
    Accepts an uploaded document (multipart/form-data, field 'document')
    and a target 'language'. Logs the upload as metadata in the
    `documents` table, then returns an AI (or placeholder) explanation
    via ai_service.py.
    """
    uploaded_file = request.files.get("document")
    language = request.form.get("language", "English")
    # Optional — associates the upload with a user once auth exists.
    # Defaults to 1 so the demo works without a login system.
    user_id = request.form.get("user_id", 1)

    if not uploaded_file:
        return error_response("No document uploaded. Attach a file under the 'document' field.", 400)

    # NOTE: Real text/OCR extraction from the PDF/image is not implemented
    # here — that would typically use a library like pypdf or pytesseract.
    # We pass an empty string, which causes ai_service to safely fall back
    # to a placeholder explanation until extraction is added.
    extracted_text = ""

    explanation = ai_service.explain_document(
        file_name=uploaded_file.filename,
        extracted_text=extracted_text,
        language=language,
    )

    # Log the upload as metadata (best-effort — never blocks the response).
    try:
        file_bytes = uploaded_file.read()
        # schema.sql restricts risk_level to Low/Medium/High — normalize
        # anything else (e.g. "Unknown" from a live AI response) to NULL
        # so the insert never fails the CHECK constraint.
        risk_level = explanation.get("risk_level")
        if risk_level not in ("Low", "Medium", "High"):
            risk_level = None

        db.execute(
            """
            INSERT INTO documents
                (user_id, file_name, file_type, file_size_kb, language,
                 document_type, ai_summary, risk_level)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                uploaded_file.filename,
                uploaded_file.content_type,
                round(len(file_bytes) / 1024, 2),
                language,
                explanation.get("document_type"),
                explanation.get("summary"),
                risk_level,
            ),
        )
    except Exception as exc:
        # Logging failures shouldn't break the user-facing explanation.
        print(f"[warn] could not log document upload: {exc}")

    message = (
        "Document explained using AI"
        if explanation.get("ai_configured")
        else "AI not configured — showing placeholder explanation"
    )
    return success_response(explanation, message)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------
@app.route("/api/health", methods=["GET"])
def health_check():
    return success_response(
        {"status": "running", "time": datetime.utcnow().isoformat()},
        "GovtAssist AI API is up",
    )


if __name__ == "__main__":
    app.run(debug=True, port=5000)
