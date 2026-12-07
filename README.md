# Support CRM - Ticketing System

A simple customer support ticket management system built with **Python (FastAPI)** + **SQLite** + **Vanilla JS/Tailwind**.

## Features
- Create support tickets with customer info
- List all tickets with clean card UI
- Real-time search (name, email, ID, subject)
- Filter by status (Open / In Progress / Closed)
- View ticket details, update status, add notes

## Tech Stack
- **Backend:** Python, FastAPI, SQLAlchemy
- **Database:** SQLite
- **Frontend:** HTML, Tailwind CSS, Vanilla JavaScript
- **Deploy:** Railway / Render

## Local Setup

```bash
# clone the repo
git clone https://github.com/jaypatel18543/support-crm.git
cd support-crm

# create virtual env
python -m venv venv
source venv/bin/activate   # on windows: venv\Scripts\activate

# install deps
pip install -r requirements.txt

# run the server
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Open http://localhost:8000 after starting the server.

## Project structure
- `backend/` — API and database logic
- `frontend/` — web interface
- `requirements.txt` — Python dependencies
- `Dockerfile` — container configuration
- `.env.example` — configuration template

## Status
Source code is available; deployment and end-to-end tests have not been independently verified. Keep credentials and customer information out of version control.
