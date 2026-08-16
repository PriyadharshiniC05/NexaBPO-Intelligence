from sqlalchemy import (
    Column, Integer, String, Float, Boolean,
    DateTime, Text, ForeignKey, Enum
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum


class UserRole(str, enum.Enum):
    admin = "admin"
    supervisor = "supervisor"
    agent = "agent"


class TicketStatus(str, enum.Enum):
    open = "open"
    in_progress = "in_progress"
    resolved = "resolved"
    closed = "closed"


class TicketPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


# ─── USER ────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True)
    name          = Column(String(100), nullable=False)
    email         = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role          = Column(Enum(UserRole), default=UserRole.agent)
    department    = Column(String(100))
    is_active     = Column(Boolean, default=True)
    avatar_color  = Column(String(10), default="#00e5ff")
    created_at    = Column(DateTime(timezone=True), server_default=func.now())

    # relationships
    tickets_assigned = relationship("Ticket", back_populates="assigned_agent", foreign_keys="Ticket.agent_id")
    performance_logs = relationship("AgentPerformance", back_populates="agent")
    chat_sessions    = relationship("ChatSession", back_populates="user")


# ─── TICKET ──────────────────────────────────────────
class Ticket(Base):
    __tablename__ = "tickets"

    id            = Column(Integer, primary_key=True, index=True)
    ticket_number = Column(String(20), unique=True, nullable=False)
    title         = Column(String(255), nullable=False)
    description   = Column(Text)
    status        = Column(Enum(TicketStatus), default=TicketStatus.open)
    priority      = Column(Enum(TicketPriority), default=TicketPriority.medium)
    category      = Column(String(100))
    client_name   = Column(String(150))
    client_email  = Column(String(150))

    agent_id      = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_by    = Column(Integer, ForeignKey("users.id"), nullable=True)

    ai_routed     = Column(Boolean, default=False)
    ai_confidence = Column(Float, default=0.0)
    resolution_note = Column(Text)

    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    updated_at    = Column(DateTime(timezone=True), onupdate=func.now())
    resolved_at   = Column(DateTime(timezone=True), nullable=True)

    assigned_agent = relationship("User", back_populates="tickets_assigned", foreign_keys=[agent_id])
    comments       = relationship("TicketComment", back_populates="ticket")


# ─── TICKET COMMENT ──────────────────────────────────
class TicketComment(Base):
    __tablename__ = "ticket_comments"

    id         = Column(Integer, primary_key=True, index=True)
    ticket_id  = Column(Integer, ForeignKey("tickets.id"))
    user_id    = Column(Integer, ForeignKey("users.id"))
    content    = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    ticket = relationship("Ticket", back_populates="comments")


# ─── AGENT PERFORMANCE ───────────────────────────────
class AgentPerformance(Base):
    __tablename__ = "agent_performance"

    id               = Column(Integer, primary_key=True, index=True)
    agent_id         = Column(Integer, ForeignKey("users.id"))
    date             = Column(DateTime(timezone=True), server_default=func.now())
    calls_handled    = Column(Integer, default=0)
    tickets_resolved = Column(Integer, default=0)
    avg_handle_time  = Column(Float, default=0.0)   # seconds
    quality_score    = Column(Float, default=0.0)   # 0-100
    csat_score       = Column(Float, default=0.0)   # 1-5
    status           = Column(String(20), default="online")  # online/busy/break/offline

    agent = relationship("User", back_populates="performance_logs")


# ─── CALL LOG ────────────────────────────────────────
class CallLog(Base):
    __tablename__ = "call_logs"

    id           = Column(Integer, primary_key=True, index=True)
    agent_id     = Column(Integer, ForeignKey("users.id"))
    ticket_id    = Column(Integer, ForeignKey("tickets.id"), nullable=True)
    duration     = Column(Integer, default=0)   # seconds
    outcome      = Column(String(50))           # resolved/escalated/dropped
    recorded_at  = Column(DateTime(timezone=True), server_default=func.now())


# ─── CLIENT FEEDBACK ─────────────────────────────────
class ClientFeedback(Base):
    __tablename__ = "client_feedback"

    id          = Column(Integer, primary_key=True, index=True)
    ticket_id   = Column(Integer, ForeignKey("tickets.id"))
    rating      = Column(Integer)               # 1-5
    comment     = Column(Text)
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())


# ─── ANOMALY ALERT ───────────────────────────────────
class AnomalyAlert(Base):
    __tablename__ = "anomaly_alerts"

    id           = Column(Integer, primary_key=True, index=True)
    alert_type   = Column(String(100))          # workload_spike / agent_underperformance / routing_delay
    severity     = Column(String(20))           # info / warning / critical
    description  = Column(Text)
    agent_id     = Column(Integer, ForeignKey("users.id"), nullable=True)
    is_resolved  = Column(Boolean, default=False)
    detected_at  = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at  = Column(DateTime(timezone=True), nullable=True)


# ─── CHAT SESSION ────────────────────────────────────
class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id"), nullable=True)
    session_id = Column(String(100), unique=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user     = relationship("User", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id         = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("chat_sessions.id"))
    role       = Column(String(10))   # user / bot
    content    = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    session = relationship("ChatSession", back_populates="messages")


# ─── WORKLOAD FORECAST ───────────────────────────────
class WorkloadForecast(Base):
    __tablename__ = "workload_forecasts"

    id              = Column(Integer, primary_key=True, index=True)
    forecast_date   = Column(DateTime(timezone=True))
    predicted_calls = Column(Integer)
    predicted_load_pct = Column(Float)
    confidence      = Column(Float)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
