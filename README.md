# Michoe Tech Labs

Michoe Tech Labs is a technology-driven innovation lab focused on creating AI-powered products, data-driven solutions, intelligent applications, automation solutions, and digital products.

## About

Michoe Tech Labs builds practical technology for real-world problems. The current Flask website presents the lab's capabilities, technology interests, project concepts, and Michoe AI assistant through a responsive browser experience.

## Features

- Modern responsive website
- Michoe AI chatbot
- AI-powered assistance through the OpenAI API
- Data-driven solutions showcase
- Interactive solution selector
- Technology showcase
- Project showcase
- Contact system with client-side email handoff and server-side validation
- Terms and Conditions and Privacy Policy pages

## Technologies

- Python
- Flask
- HTML and Jinja templates
- CSS
- JavaScript
- OpenAI API
- python-dotenv

## Project Structure

```text
Michoe_Tech_Labs/
├── app.py
├── run.bat
├── requirements.txt
├── .env.example
├── .gitignore
├── README.md
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── about.html
│   ├── contact.html
│   ├── privacy.html
│   └── TandC.html
└── static/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── contact.js
    │   ├── home.js
    │   ├── site.js
    │   └── terms.js
    └── images/
```

## Installation

Clone the repository and enter the project directory:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd michoe-tech-labs
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
venv\Scripts\Activate.ps1
```

Windows Command Prompt:

```bat
venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

## Environment Variables

Create a local `.env` file in the project root based on `.env.example`:

```env
OPENAI_API_KEY=your_api_key_here
```

Never commit the `.env` file or API keys to GitHub. The API key is read by Flask on the server and is never placed in frontend files.

## Running the Application

Start the Flask development server directly with:

```bash
python app.py
```

Then open `http://127.0.0.1:5000/` in a browser. On Windows, `run.bat` creates or uses `.venv`, installs the requirements when needed, starts Flask, and opens the homepage automatically.

Debug mode is disabled by default. For local troubleshooting only, set `FLASK_DEBUG=1` before starting the application.

## Michoe AI

Michoe AI is the general-purpose AI assistant developed for Michoe Tech Labs. The browser sends a user message and recent conversation context to the Flask `/api/chat` endpoint. Flask validates the request, calls the OpenAI Responses API using the server-side environment variable, and returns only the generated text.

```text
Browser
  → Flask /api/chat
  → OpenAI API
  → Flask
  → Browser
```

## Future Development

The following are future plans, not current features:

- AI-powered Data Analyst
- Document AI
- Business Intelligence tools
- Automation solutions
- AI-powered digital products
- Analytics dashboards

## License

License information will be added.
