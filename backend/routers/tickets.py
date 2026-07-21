from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from datetime import datetime, timezone
from typing import Optional

from ..database import get_db
from ..models import Ticket, Note
from ..schemas import TicketCreate, TicketUpdate, TicketOut, TicketListItem

router = APIRouter(prefix="/api/tickets", tags=["tickets"])


# helper to generate ticket id like TKT-001, TKT-002...
def generate_ticket_id(db: Session) -> str:
    last = db.query(Ticket).order_by(Ticket.id.desc()).first()
    if last is None:
        return "TKT-001"
    
    # extract number from last ticket_id
    try:
        num = int(last.ticket_id.split("-")[1]) + 1
    except (IndexError, ValueError):
        num = 1
    
    return f"TKT-{str(num).zfill(3)}"


# POST /api/tickets - create new ticket
@router.post("")
def create_ticket(data: TicketCreate, db: Session = Depends(get_db)):
    new_ticket = Ticket(
        ticket_id=generate_ticket_id(db),
        customer_name=data.customer_name.strip(),
        customer_email=data.customer_email.strip().lower(),
        subject=data.subject.strip(),
        description=data.description.strip(),
        status="Open"
    )
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return {
        "ticket_id": new_ticket.ticket_id,
        "created_at": new_ticket.created_at.isoformat(),
        "message": "Ticket created successfully"
    }


# GET /api/tickets - list all with optional search & filter
@router.get("", response_model=list[TicketListItem])
def list_tickets(
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Ticket)

    # filter by status if provided
    if status and status in ["Open", "In Progress", "Closed"]:
        query = query.filter(Ticket.status == status)

    # search across multiple fields
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Ticket.customer_name.ilike(search_term),
                Ticket.ticket_id.ilike(search_term),
                Ticket.customer_email.ilike(search_term),
                Ticket.subject.ilike(search_term),
                Ticket.description.ilike(search_term),
            )
        )

    tickets = query.order_by(Ticket.created_at.desc()).all()
    return tickets


# GET /api/tickets/{ticket_id} - single ticket with notes
@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket(ticket_id: str, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.ticket_id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket


# PUT /api/tickets/{ticket_id} - update status and/or add note
@router.put("/{ticket_id}")
def update_ticket(ticket_id: str, data: TicketUpdate, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.ticket_id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # update status if provided
    if data.status and data.status in ["Open", "In Progress", "Closed"]:
        ticket.status = data.status

    ticket.updated_at = datetime.now(timezone.utc)

    # add note if provided
    if data.note and data.note.strip():
        new_note = Note(
            ticket_id=ticket.ticket_id,
            note_text=data.note.strip()
        )
        db.add(new_note)

    db.commit()
    db.refresh(ticket)

    return {
        "success": True,
        "updated_at": ticket.updated_at.isoformat(),
        "message": "Ticket updated"
    }