"""
GovtAssist AI — AI Service
---------------------------
Handles sending an uploaded document's extracted text to an AI model
(Anthropic Claude) for a plain-language explanation.

If no API key is configured, this module returns a clearly-labeled
placeholder response instead of failing, so the app stays usable in a
demo/dev environment without any credentials.

To enable real AI explanations:
    1. pip install anthropic
    2. Set the ANTHROPIC_API_KEY environment variable
       (e.g. in a .env file loaded via python-dotenv, or exported in your shell)
"""

import os

# API key is read from the environment — never hard-code keys in source.
ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")

SYSTEM_PROMPT = (
    "You are a helpful assistant that explains government documents "
    "(notices, forms, letters) in simple, plain language for everyday "
    "citizens. Summarize the document type, give 3-5 key points, explain "
    "what action (if any) the person needs to take, and note any deadline. "
    "Respond in the requested language. Keep it concise and non-technical."
)


def is_ai_configured():
    """Returns True if a real AI API key is available."""
    return bool(ANTHROPIC_API_KEY)


def _placeholder_explanation(file_name, language):
    """
    Fallback response used when no API key is configured.
    Clearly marked as placeholder data so the frontend/backend never
    silently pretend to be a real AI response.
    """
    return {
        "ai_configured": False,
        "document_name": file_name,
        "language": language,
        "document_type": "Sample Document — AI not configured",
        "summary": (
            "This is placeholder text. Connect an ANTHROPIC_API_KEY environment "
            "variable to get a real AI-generated explanation of your uploaded document."
        ),
        "key_points": [
            "No AI API key was found in the server environment.",
            "This response is static sample content, not generated from your file.",
            "Once configured, the same document will be sent to Claude for a real explanation.",
        ],
        "action_needed": "No action needed — this is a demo response.",
        "deadline": "N/A",
        "risk_level": "Low",
    }


def explain_document(file_name, extracted_text, language="English"):
    """
    Main entry point: given a document's extracted text, return an AI
    explanation. Falls back to placeholder data if no API key is set,
    or if the AI call fails for any reason.

    Args:
        file_name (str): original uploaded file name, for display purposes.
        extracted_text (str): plain text extracted from the PDF/image (via
            OCR or PDF text extraction — not implemented here).
        language (str): language the explanation should be written in.

    Returns:
        dict: explanation data, always safe to jsonify directly.
    """
    if not is_ai_configured():
        return _placeholder_explanation(file_name, language)

    if not extracted_text or not extracted_text.strip():
        # No text was extracted (e.g. OCR step not implemented yet) —
        # still avoid crashing; return a helpful placeholder instead.
        return _placeholder_explanation(file_name, language)

    try:
        # Import here so the app doesn't require the `anthropic` package
        # to be installed unless AI is actually configured and used.
        import anthropic

        client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

        user_prompt = (
            f"Explain the following government document in {language}.\n\n"
            f"Document text:\n{extracted_text}"
        )

        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=800,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": user_prompt}],
        )

        ai_text = "".join(
            block.text for block in response.content if hasattr(block, "text")
        )

        return {
            "ai_configured": True,
            "document_name": file_name,
            "language": language,
            "document_type": "AI-generated explanation",
            "summary": ai_text,
            "key_points": [],   # a real implementation could ask the model
            "action_needed": "",  # to return structured JSON instead of free text
            "deadline": "",
            "risk_level": "Unknown",
        }

    except Exception as exc:
        # Never let an AI/network failure crash the request — degrade gracefully.
        fallback = _placeholder_explanation(file_name, language)
        fallback["error"] = f"AI request failed, showing placeholder instead: {exc}"
        return fallback
