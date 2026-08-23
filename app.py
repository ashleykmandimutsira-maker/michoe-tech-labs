# Standard-library imports used for email validation and environment settings.
import re
import os
import logging
import time
from collections import defaultdict, deque

# Flask objects used to create the application, render templates, and read forms.
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request
from openai import OpenAI

# Load local development values from .env without exposing them to templates.
load_dotenv()

# Create the Flask application instance used by the development server.
app = Flask(__name__)

# Keep operational failures in the server log while returning safe client messages.
logger = logging.getLogger(__name__)

# Configure the API client only on the server; the key is never sent to the browser.
openai_api_key = os.getenv("OPENAI_API_KEY")
openai_client = OpenAI(api_key=openai_api_key) if openai_api_key and openai_api_key != "YOUR_API_KEY_HERE" else None

# Limit each client to a small number of requests during a rolling minute.
CHAT_MAX_MESSAGE_LENGTH = 4000
CHAT_MAX_HISTORY_ITEMS = 12
CHAT_RATE_LIMIT = 10
CHAT_RATE_WINDOW_SECONDS = 60
chat_request_times = defaultdict(deque)

# Keep Michoe AI's identity and capabilities consistent across conversations.
MICHOE_AI_INSTRUCTIONS = """
You are Michoe AI, an AI assistant created by Michoe Tech Labs.
Be professional, friendly, helpful, clear, concise, and technically capable.
Explain technical concepts in beginner-friendly language when appropriate.
You can help with general questions, technology, programming, data analytics,
artificial intelligence, machine learning, business ideas, productivity,
education, software development, digital products, and Michoe Tech Labs services.
When asked about Michoe Tech Labs, describe only what is established here:
the lab focuses on AI solutions, data analytics, machine learning, automation,
software development, and digital products. Do not invent clients, employees,
products, services, results, or capabilities that are not known.
""".strip()


def _chat_rate_limited(client_key):
    """Return whether a client has exceeded the rolling chat request limit."""
    now = time.monotonic()
    requests = chat_request_times[client_key]
    while requests and now - requests[0] > CHAT_RATE_WINDOW_SECONDS:
        requests.popleft()
    if len(requests) >= CHAT_RATE_LIMIT:
        return True
    requests.append(now)
    return False


def _clean_chat_history(history):
    """Keep only safe, recent user and assistant messages for context."""
    if not isinstance(history, list):
        return []
    cleaned = []
    for item in history[-CHAT_MAX_HISTORY_ITEMS:]:
        if not isinstance(item, dict) or item.get("role") not in {"user", "assistant"}:
            continue
        content = item.get("content")
        if isinstance(content, str) and content.strip():
            cleaned.append({"role": item["role"], "content": content.strip()[:CHAT_MAX_MESSAGE_LENGTH]})
    return cleaned

# Render the homepage when visitors open the root URL.
@app.route("/")
def home():
    return render_template("index.html")

# Render the company's about page.
@app.route("/about")
def about():
    return render_template("about.html")

# Accept contact-page visits and contact-form submissions.
@app.route("/contact", methods=["GET", "POST"])
def contact():
    # Keep submitted values available for rendering and form repopulation.
    form_data = {
        "name": "",
        "email": "",
        "subject": "",
        "phone": "",
        "location": "",
        "message": "",
    }

    # Collect validation messages and track whether the submission is valid.
    errors = {}
    submitted = False

    # Normalize submitted form values and validate the required fields.
    if request.method == "POST":
        form_data = {field: request.form.get(field, "").strip() for field in form_data}

        # Validate the visitor's name.
        if not form_data["name"]:
            errors["name"] = "Please enter your name."

        # Validate that an email address was provided and has a valid shape.
        if not form_data["email"]:
            errors["email"] = "Please enter your email address."
        elif not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", form_data["email"]):
            errors["email"] = "Please enter a valid email address."

        # Validate the message and enforce the maximum length used by the form.
        if not form_data["message"]:
            errors["message"] = "Please tell us how we can help."
        elif len(form_data["message"]) > 1000:
            errors["message"] = "Your message must be 1000 characters or fewer."

        # A submission is ready only when no validation errors were collected.
        submitted = not errors

    # Render the contact page with its current values and validation state.
    return render_template(
        "contact.html", form_data=form_data, errors=errors, submitted=submitted
    )

# Support both the preferred and legacy terms-and-conditions URLs.
@app.route("/terms")
@app.route("/TandC")
def terms():
    return render_template("TandC.html")

# Render the privacy policy page.
@app.route("/privacy")
def privacy():
    return render_template("privacy.html")


# Receive browser messages, call OpenAI, and return only the generated text.
@app.post("/api/chat")
def chat_api():
    # Reject oversized or malformed requests before contacting the AI provider.
    payload = request.get_json(silent=True) or {}
    message = payload.get("message", "")
    if not isinstance(message, str) or not message.strip():
        return jsonify({"error": "Please enter a message."}), 400
    message = message.strip()
    if len(message) > CHAT_MAX_MESSAGE_LENGTH:
        return jsonify({"error": "Your message is too long. Please keep it under 4000 characters."}), 400

    # Apply lightweight per-client protection without adding another dependency.
    if _chat_rate_limited(request.remote_addr or "unknown"):
        return jsonify({"error": "Too many requests. Please wait a moment and try again."}), 429

    # Return a safe configuration message when the server has no API key.
    if openai_client is None:
        logger.error("OPENAI_API_KEY is not configured; chat request cannot be completed.")
        return jsonify({"error": "Sorry, Michoe AI is temporarily unavailable. Please try again."}), 503

    # Send recent browser history plus the new message to the Responses API.
    history = _clean_chat_history(payload.get("history", []))
    history.append({"role": "user", "content": message})
    try:
        result = openai_client.responses.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            instructions=MICHOE_AI_INSTRUCTIONS,
            input=history,
        )
        response_text = result.output_text.strip()
        if not response_text:
            raise ValueError("OpenAI returned an empty response")
        return jsonify({"response": response_text})
    except Exception:
        logger.exception("Michoe AI request failed")
        return jsonify({"error": "Sorry, Michoe AI is temporarily unavailable. Please try again."}), 502

# Start Flask directly when this file is run instead of imported by a server.
if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG") == "1")