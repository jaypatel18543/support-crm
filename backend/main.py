from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path

from .database import engine, Base
from .routers import tickets

# create tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Support CRM", version="1.0.0")

# cors - needed for frontend to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # fine for this project
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# mount frontend static files
frontend_path = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/static", StaticFiles(directory=str(frontend_path)), name="static")

# api routes
app.include_router(tickets.router)


# serve frontend pages
from fastapi.responses import FileResponse

@app.get("/")
def serve_home():
    return FileResponse(str(frontend_path / "index.html"))

@app.get("/create")
def serve_create():
    return FileResponse(str(frontend_path / "create.html"))

@app.get("/ticket/{ticket_id}")
def serve_ticket(ticket_id: str):
    return FileResponse(str(frontend_path / "ticket.html"))