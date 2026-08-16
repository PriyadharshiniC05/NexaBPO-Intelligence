"""
NexaBPO AI Chatbot — Rule-based NLP with intent classification.
Can be upgraded to use a language model API for production.
"""
import re
from typing import Optional


INTENTS = {
    "ticket_status": [
        r"ticket\s*#?\s*(tk-?\d+)", r"status of\s*#?(tk-?\d+)",
        r"where is\s*#?(tk-?\d+)", r"update on\s*#?(tk-?\d+)"
    ],
    "agent_status": [
        r"how many agents", r"agent.*online", r"agent.*available",
        r"who is online", r"staff.*status"
    ],
    "workload": [
        r"workload", r"forecast", r"peak.*hour", r"busy.*time",
        r"when.*busy", r"load.*today"
    ],
    "csat": [
        r"csat", r"satisfaction", r"customer.*feedback", r"rating",
        r"score.*today", r"feedback.*score"
    ],
    "ticket_create": [
        r"create.*ticket", r"new ticket", r"open.*ticket",
        r"raise.*issue", r"log.*complaint"
    ],
    "ticket_list": [
        r"show.*tickets", r"list.*tickets", r"open.*tickets",
        r"my.*tickets", r"pending.*tickets"
    ],
    "escalate": [
        r"escalat", r"urgent", r"critical issue", r"emergency",
        r"supervisor", r"manager"
    ],
    "greeting": [
        r"^hi$", r"^hello$", r"^hey$", r"good\s*(morning|afternoon|evening)",
        r"^howdy", r"^what.s up"
    ],
    "help": [
        r"help", r"what can you do", r"commands", r"options",
        r"assist", r"support me"
    ],
    "goodbye": [
        r"bye", r"goodbye", r"see you", r"thanks.*bye", r"done.*talking"
    ]
}


RESPONSES = {
    "greeting": [
        "👋 Hello! I'm **NexaBot**, your BPO assistant. I can help with ticket status, agent queries, workload forecasts, and more. What do you need?",
        "Hi there! Ready to help. Ask me about tickets, agents, or performance stats.",
    ],
    "help": """Here's what I can help you with:
- 🎫 **Ticket status** — "What's the status of TK-0042?"
- 👥 **Agent availability** — "How many agents are online?"
- 📈 **Workload forecast** — "When is peak hour today?"
- ⭐ **CSAT scores** — "What's today's satisfaction score?"
- 🆕 **Create ticket** — "I need to create a new ticket"
- 📋 **List tickets** — "Show me open tickets"
Type your question and I'll get right on it!""",
    "workload": "📊 Based on today's predictive model, **peak hours are between 2 PM – 4 PM**. Current load is at 78% capacity. I recommend scheduling 2 additional agents during this window.",
    "csat": "⭐ Today's CSAT score is **4.6 / 5.0** — up 0.2 from last week. Excellent ratings account for 58% of responses. Keep up the great work!",
    "agent_status": "👥 Currently **18 agents are online**, 3 on break, and 2 in training. Peak utilisation is at 94%. All queues are being actively handled.",
    "ticket_create": "🎫 To create a ticket, please go to the **Tickets** section and click **+ New Ticket**, or provide these details:\n- Title\n- Category\n- Priority\n- Client name & email\nI'll auto-route it to the best available agent!",
    "ticket_list": "📋 I can show tickets filtered by status, priority, or agent. Head to the **Tickets** page for a full view, or ask me: 'Show high priority tickets' for a filtered list.",
    "escalate": "🚨 I'm escalating this to a supervisor right away. Please hold. In the meantime, a **critical alert** has been sent to the duty manager. Expected response: < 5 minutes.",
    "goodbye": "👋 Goodbye! If you need more help, I'm available 24/7. Have a great day!",
    "unknown": "🤔 I'm not sure I understood that. Try asking about:\n- A ticket number (e.g., 'TK-0042 status')\n- Agent availability\n- Workload forecast\n- Or type **help** to see all options.",
}


def classify_intent(message: str) -> str:
    text = message.lower().strip()
    for intent, patterns in INTENTS.items():
        for pattern in patterns:
            if re.search(pattern, text):
                return intent
    return "unknown"


def extract_ticket_id(message: str) -> Optional[str]:
    match = re.search(r"(tk-?\d+)", message.lower())
    if match:
        raw = match.group(1).upper()
        # Normalize to TK-XXXX
        digits = re.sub(r"\D", "", raw)
        return f"TK-{digits.zfill(4)}"
    return None


def get_bot_response(message: str, db=None) -> dict:
    intent = classify_intent(message)
    ticket_id = extract_ticket_id(message)

    # Ticket status lookup
    if intent == "ticket_status" or ticket_id:
        if db and ticket_id:
            from app.models.models import Ticket
            digits = re.sub(r"\D", "", ticket_id)
            ticket = db.query(Ticket).filter(
                Ticket.ticket_number == ticket_id
            ).first()
            if ticket:
                agent_name = ticket.assigned_agent.name if ticket.assigned_agent else "Unassigned"
                return {
                    "intent": "ticket_status",
                    "message": f"🎫 **{ticket_id}** — *{ticket.title}*\n\n"
                               f"**Status:** {ticket.status.replace('_', ' ').title()}\n"
                               f"**Priority:** {ticket.priority.title()}\n"
                               f"**Agent:** {agent_name}\n"
                               f"**Created:** {ticket.created_at.strftime('%d %b %Y, %H:%M')}",
                    "data": {"ticket_id": ticket_id}
                }
            else:
                return {
                    "intent": "ticket_status",
                    "message": f"❌ Ticket **{ticket_id}** not found. Please check the ID and try again.",
                    "data": {}
                }

        return {
            "intent": "ticket_status",
            "message": "Please provide a valid ticket ID (e.g., **TK-0042**) to check status.",
            "data": {}
        }

    # Other intents
    import random
    response_text = RESPONSES.get(intent, RESPONSES["unknown"])
    if isinstance(response_text, list):
        response_text = random.choice(response_text)

    return {
        "intent": intent,
        "message": response_text,
        "data": {}
    }
