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
git clone <your-repo-url>
cd support-crm

# create virtual env
python -m venv venv
source venv/bin/activate   # on windows: venv\Scripts\activate

# install deps
pip install -r requirements.txt

# run the server
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000